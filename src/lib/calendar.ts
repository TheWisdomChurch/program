import { WPC27_CONFIG } from '@/config/wpc27';
import type { CampSession } from '@/types/wpc27';

function toIcsTimestamp(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

export function downloadSessionIcs(session: CampSession): void {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//The Wisdom Church//WPC 27//EN',
    'BEGIN:VEVENT',
    `UID:${session.id}@wpc27.wisdomchurchhq.org`,
    `DTSTAMP:${toIcsTimestamp(new Date().toISOString())}`,
    `DTSTART:${toIcsTimestamp(session.startIso)}`,
    `DTEND:${toIcsTimestamp(session.endIso)}`,
    `SUMMARY:WPC '27 — ${session.title}`,
    `DESCRIPTION:${session.description} | Theme: ${WPC27_CONFIG.theme}`,
    `LOCATION:${WPC27_CONFIG.venue.address}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `wpc27-${session.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
