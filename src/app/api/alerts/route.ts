import { NextResponse } from 'next/server';
import { appendFile, mkdir } from 'fs/promises';
import path from 'path';
import { z } from 'zod';
import { WPC27_CONFIG } from '@/config/wpc27';

const AlertSchema = z.object({
  type: z.enum(['minister-reveal-alert', 'vendor-inquiry']),
  email: z.string().trim().email('Valid email is required'),
  name: z.string().trim().optional().default(''),
  phone: z.string().trim().optional().default(''),
  category: z.string().trim().optional().default(''),
});

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = AlertSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid details.' },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const baseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || WPC27_CONFIG.api.baseUrl).replace(/\/$/, '');
    const slug = process.env.NEXT_PUBLIC_WPC_FORM_SLUG || WPC27_CONFIG.api.formSlug;
    const upstreamUrl = `${baseUrl}/forms/${encodeURIComponent(slug)}/submissions`;

    let synced = false;
    try {
      const res = await fetch(upstreamUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          values: {
            full_name: data.name || data.email.split('@')[0],
            email: data.email,
            phone: data.phone,
            inquiry_type: data.type,
            category: data.category,
            source_app: 'wpc27-web',
          },
        }),
        signal: AbortSignal.timeout(6000),
      });
      synced = res.ok;
    } catch {
      synced = false;
    }

    if (!synced) {
      try {
        const dir = path.join(process.cwd(), '.data');
        await mkdir(dir, { recursive: true });
        await appendFile(
          path.join(dir, 'wpc27-alerts-backup.jsonl'),
          `${JSON.stringify({ ...data, savedAt: new Date().toISOString() })}\n`,
          'utf8'
        );
      } catch {
        console.error('[WPC27_BACKUP_ALERT]', JSON.stringify(data));
      }
    }

    return NextResponse.json({ success: true, synced });
  } catch {
    return NextResponse.json({ success: false, message: 'Could not save request.' }, { status: 500 });
  }
}
