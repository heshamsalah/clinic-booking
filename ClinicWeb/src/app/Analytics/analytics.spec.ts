import { Appointment } from '../Appointments/appointment';
import { Doctor } from '../Doctors/doctor';
import { summarize, toCsv } from './analytics';

const DOCTORS = [
  { id: 1, specialty: 'Dentist' },
  { id: 2, specialty: 'Cardiologist' },
] as Doctor[];

const DAYS = ['2026-12-29', '2026-12-30'];
const TIMES = ['08:00', '08:30'];

function appointment(
  doctorId: number,
  patientId: number,
  startsAt: string,
  isCancelled = false,
  hasAttended = false,
) {
  return { doctorId, patientId, startsAt, isCancelled, hasAttended } as Appointment;
}

describe('analytics', () => {
  const summary = summarize(
    [
      appointment(1, 1, '2026-12-29T08:00:00', false, true),
      appointment(1, 1, '2026-12-29T08:30:00'),
      appointment(2, 2, '2026-12-30T08:00:00'),
      appointment(2, 3, '2026-12-30T08:30:00', true),
    ],
    DOCTORS,
    DAYS,
    TIMES,
    '2026-12-29T12:00:00',
  );

  it('counts booked, attended, cancelled and patients', () => {
    expect(summary.booked).toBe(3);
    expect(summary.cancelled).toBe(1);
    expect(summary.attended).toBe(1);
    expect(summary.patients).toBe(2);
  });

  it('counts only coming times as still free', () => {
    expect(summary.freeLeft).toBe(3);
  });

  it('shares out the bookings', () => {
    expect(summary.percent).toBe(38);
    expect(summary.byDay.map((day) => day.percent)).toEqual([50, 25]);
    expect(summary.byTime.map((time) => time.booked)).toEqual([2, 1]);
    expect(summary.bySpecialty.map((item) => item.key)).toEqual(['Dentist', 'Cardiologist']);
  });

  it('gives zeros when there is nothing', () => {
    expect(summarize([], [], [], [], '2026-12-29T12:00:00').percent).toBe(0);
  });

  it('writes a CSV that survives commas and quotes', () => {
    expect(
      toCsv([
        ['Name', 'Note'],
        ['Ali, Omar', 'says "hi"'],
      ]),
    ).toBe('"Name","Note"\r\n"Ali, Omar","says ""hi"""');
  });
});
