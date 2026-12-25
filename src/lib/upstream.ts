import { appendFile, mkdir } from 'fs/promises';
import path from 'path';
import { WPC27_CONFIG } from '@/config/wpc27';

/**
 * Resolves the backend API base URL for server-side Next.js route handlers.
 * Prefers Docker-internal API_INTERNAL_URL when running in production compose
 * to avoid external Cloudflare/Traefik roundtrips, falling back to public URL.
 */
export function resolveApiV1BaseUrl(): string {
  const internalRaw = process.env.API_INTERNAL_URL?.trim();
  const publicRaw = process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || WPC27_CONFIG.api.baseUrl;
  const raw = internalRaw || publicRaw;
  const clean = raw.replace(/\/+$/, '');
  return clean.endsWith('/api/v1') ? clean : `${clean}/api/v1`;
}

export function resolveWpcFormSubmissionUrl(): { slug: string; url: string } {
  const slug = process.env.NEXT_PUBLIC_WPC_FORM_SLUG?.trim() || WPC27_CONFIG.api.formSlug;
  const baseUrl = resolveApiV1BaseUrl();
  return {
    slug,
    url: `${baseUrl}/forms/${encodeURIComponent(slug)}/submissions`,
  };
}

export async function persistFallbackRecord(
  filename: string,
  record: Record<string, unknown>,
  logTag: string
): Promise<void> {
  const line = `${JSON.stringify({ ...record, savedAt: new Date().toISOString() })}\n`;
  try {
    const dir = path.join(process.cwd(), '.data');
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, filename), line, 'utf8');
  } catch {
    try {
      await appendFile(path.join('/tmp', filename), line, 'utf8');
    } catch {
      console.error(`[${logTag}]`, JSON.stringify(record));
    }
  }
}
