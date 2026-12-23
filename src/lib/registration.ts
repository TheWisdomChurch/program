import type { WpcRegistrationPayload, WpcRegistrationResult } from '@/types/wpc27';

export async function submitWpcRegistration(
  payload: WpcRegistrationPayload
): Promise<WpcRegistrationResult> {
  const res = await fetch('/api/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = (await res.json()) as WpcRegistrationResult & { message?: string };
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Unable to complete registration. Please try again.');
  }
  return data;
}
