export function kuwaitNow(): string {
  return new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Kuwait' }).replace(' ', 'T');
}

export function addDays(date: string, days: number): string {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export function weekday(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function openDaysFrom(date: string, count: number, openDays: number[]): string[] {
  const days: string[] = [];

  for (let day = date; days.length < count; day = addDays(day, 1)) {
    if (openDays.includes(weekday(day))) {
      days.push(day);
    }
  }

  return days;
}

export function firstOpenDay(now: string, lastTime: string, openDays: number[]): string {
  const [today, time] = now.split('T');
  const start = time > `${lastTime}:00` ? addDays(today, 1) : today;

  return openDaysFrom(start, 1, openDays)[0];
}

export function openDaysOfWeek(date: string, openDays: number[]): string[] {
  return openDaysFrom(addDays(date, -weekday(date)), openDays.length, openDays);
}

export function openDaysOfMonth(month: string, openDays: number[]): string[] {
  const days: string[] = [];

  for (let day = `${month}-01`; day.startsWith(month); day = addDays(day, 1)) {
    if (openDays.includes(weekday(day))) {
      days.push(day);
    }
  }

  return days;
}

export function hasEnded(startsAt: string, now: string, slotMinutes: number): boolean {
  return Date.parse(`${startsAt}Z`) + slotMinutes * 60 * 1000 <= Date.parse(`${now}Z`);
}
