export type DigestFrequency = 'weekly' | 'monthly';

export function computeNextSendAt(
  frequency: DigestFrequency,
  day: number,
  hour: number,
  from = new Date(),
) {
  const candidate = new Date(from);
  candidate.setUTCHours(hour, 0, 0, 0);
  candidate.setUTCSeconds(0, 0);

  if (frequency === 'weekly') {
    const currentDay = candidate.getUTCDay();
    let daysUntil = (day - currentDay + 7) % 7;

    if (daysUntil === 0 && candidate.getTime() <= from.getTime()) {
      daysUntil = 7;
    }

    candidate.setUTCDate(candidate.getUTCDate() + daysUntil);
  } else {
    candidate.setUTCDate(day);
    if (candidate.getTime() <= from.getTime()) {
      candidate.setUTCMonth(candidate.getUTCMonth() + 1);
      candidate.setUTCDate(day);
    }
  }

  return candidate;
}

export function formatNextSendLabel(date: Date) {
  return date.toLocaleString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short',
  });
}

export function hourLabel(hour: number) {
  if (hour === 0) return '12 AM';
  if (hour === 12) return '12 PM';
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
}

export const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DIGEST_HOURS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
