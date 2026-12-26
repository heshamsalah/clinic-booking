const SLOTS_PER_DAY = 16;
const OPENING_HOUR = 8;
const LAST_SLOT = '15:30:00';
const THURSDAY = 4;
const SLOT_LENGTH = 30 * 60 * 1000;

export function kuwaitNow(): string {
  return new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Kuwait' }).replace(' ', 'T');
}

export function addDays(date: string, days: number): string {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export function firstOpenDay(now: string): string {
  const [today, time] = now.split('T');
  let day = time > LAST_SLOT ? addDays(today, 1) : today;

  while (!isOpenDay(day)) {
    day = addDays(day, 1);
  }

  return day;
}

export function workWeek(date: string): string[] {
  const sunday = addDays(date, -weekday(date));
  return [0, 1, 2, 3, 4].map((offset) => addDays(sunday, offset));
}

export function slotsOf(date: string): string[] {
  if (!isOpenDay(date)) {
    return [];
  }

  return Array.from({ length: SLOTS_PER_DAY }, (_, index) => {
    const hour = String(OPENING_HOUR + Math.floor(index / 2)).padStart(2, '0');
    const minutes = index % 2 === 0 ? '00' : '30';
    return `${date}T${hour}:${minutes}:00`;
  });
}

export function hasEnded(startsAt: string, now: string): boolean {
  return Date.parse(`${startsAt}Z`) + SLOT_LENGTH <= Date.parse(`${now}Z`);
}

function isOpenDay(date: string): boolean {
  return weekday(date) <= THURSDAY;
}

function weekday(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}
