import {
  firstOpenDay,
  hasEnded,
  openDaysFrom,
  openDaysOfMonth,
  openDaysOfWeek,
} from './clinic-time';

const LAST_TIME = '15:30';
const OPEN_DAYS = [0, 1, 2, 3, 4];

describe('clinic-time', () => {
  it.each([
    ['2026-12-29T10:00:00', '2026-12-29', 'today while there are times left'],
    ['2026-12-29T15:30:00', '2026-12-29', 'today at the last time'],
    ['2026-12-29T15:30:01', '2026-12-30', 'tomorrow when the last time has passed'],
    ['2026-12-31T18:00:00', '2027-01-03', 'Sunday after Thursday closes'],
    ['2027-01-01T09:00:00', '2027-01-03', 'Sunday when it is Friday'],
  ])('at %s the first open day is %s: %s', (now, expected) => {
    expect(firstOpenDay(now, LAST_TIME, OPEN_DAYS)).toBe(expected);
  });

  it('skips Friday and Saturday', () => {
    expect(openDaysFrom('2026-12-29', 5, OPEN_DAYS)).toEqual([
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-03',
      '2027-01-04',
    ]);
  });

  it('follows other open days', () => {
    expect(openDaysFrom('2026-12-29', 2, [5, 6])).toEqual(['2027-01-01', '2027-01-02']);
  });

  it('finds the open days of a week and a month', () => {
    expect(openDaysOfWeek('2026-12-29', OPEN_DAYS)).toHaveLength(5);
    expect(openDaysOfWeek('2026-12-29', OPEN_DAYS)[0]).toBe('2026-12-27');
    expect(openDaysOfMonth('2026-12', OPEN_DAYS)).toHaveLength(23);
  });

  it('shows about one month in the calendar', () => {
    const days = openDaysFrom('2026-12-29', 21, OPEN_DAYS);
    expect(days.at(-1)).toBe('2027-01-26');
  });

  it('ends an appointment when its slot is over', () => {
    expect(hasEnded('2026-12-29T10:00:00', '2026-12-29T10:29:59', 30)).toBe(false);
    expect(hasEnded('2026-12-29T10:00:00', '2026-12-29T10:30:00', 30)).toBe(true);
  });
});
