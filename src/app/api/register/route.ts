import { NextResponse } from 'next/server';
import { z } from 'zod';
import { persistFallbackRecord, resolveWpcFormSubmissionUrl } from '@/lib/upstream';

const RegistrationSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Valid email address is required'),
  phone: z.string().trim().min(6, 'Phone number is required'),
  attendanceMode: z.enum(['in-person', 'online']),
  daysAttending: z.array(z.string()).min(1, 'Select at least one conference day'),
  location: z.string().trim().optional().default(''),
  prayerRequest: z.string().trim().optional().default(''),
  utmSource: z.string().trim().optional().default(''),
  utmMedium: z.string().trim().optional().default(''),
  utmCampaign: z.string().trim().optional().default(''),
});

function generatePassCode(fullName: string): string {
  const initials = fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || 'W')
    .join('');
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `WPC27-${initials}-${rand}`;
}

async function postToBackendWithRetry(
  url: string,
  values: Record<string, string>,
  retries = 2
): Promise<{ ok: boolean; status: number; message?: string }> {
  let lastStatus = 0;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ values }),
        signal: AbortSignal.timeout(8000),
      });
      lastStatus = res.status;
      if (res.ok) {
        const json = (await res.json().catch(() => ({}))) as { message?: string };
        return { ok: true, status: res.status, message: json.message };
      }
      // Do not retry 4xx validation/not-found errors
      if (res.status >= 400 && res.status < 500) {
        return { ok: false, status: res.status };
      }
    } catch {
      // Transient network error — retry
    }
    if (attempt < retries) {
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
  }
  return { ok: false, status: lastStatus };
}

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = RegistrationSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || 'Invalid registration details.',
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const passCode = generatePassCode(data.fullName);

    const values: Record<string, string> = {
      full_name: data.fullName,
      name: data.fullName,
      email: data.email,
      phone: data.phone,
      attendance_mode: data.attendanceMode,
      days_attending: data.daysAttending.join(', '),
      location: data.location,
      prayer_request: data.prayerRequest,
      pass_code: passCode,
      utm_source: data.utmSource,
      utm_medium: data.utmMedium,
      utm_campaign: data.utmCampaign,
      source_app: 'wpc27-web',
    };

    const { slug, url: upstreamUrl } = resolveWpcFormSubmissionUrl();

    const upstream = await postToBackendWithRetry(upstreamUrl, values, 2);

    if (!upstream.ok) {
      await persistFallbackRecord(
        'wpc27-registrations-backup.jsonl',
        {
          type: 'registration',
          slug,
          upstreamStatus: upstream.status,
          values,
        },
        'WPC27_BACKUP_REGISTRATION'
      );
    }

    return NextResponse.json({
      success: true,
      passCode,
      fullName: data.fullName,
      email: data.email,
      attendanceMode: data.attendanceMode,
      daysAttending: data.daysAttending,
      syncedToBackend: upstream.ok,
      message: upstream.ok
        ? upstream.message || 'Registration confirmed and synced with The Wisdom Church!'
        : 'Registration received and queued safely! Your WPC ’27 Attendance Pass is ready.',
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Unable to process registration right now. Please try again.' },
      { status: 500 }
    );
  }
}
