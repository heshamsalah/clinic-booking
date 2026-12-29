import { Appointment } from '../Appointments/appointment';
import { Doctor } from '../Doctors/doctor';

export interface Share {
  key: string;
  booked: number;
  total: number;
  percent: number;
}

export interface Summary {
  booked: number;
  freeLeft: number;
  percent: number;
  cancelled: number;
  attended: number;
  patients: number;
  byDay: Share[];
  byTime: Share[];
  bySpecialty: Share[];
}

export function summarize(
  appointments: Appointment[],
  doctors: Doctor[],
  days: string[],
  times: string[],
  now: string,
): Summary {
  const active = appointments.filter((appointment) => !appointment.isCancelled);
  const specialties = [...new Set(doctors.map((doctor) => doctor.specialty))];
  const specialtyOf = new Map(doctors.map((doctor) => [doctor.id, doctor.specialty]));

  const allSlots = doctors.length * days.length * times.length;
  const comingSlots =
    days.flatMap((day) => times.filter((time) => `${day}T${time}:00` >= now)).length *
    doctors.length;
  const comingBooked = active.filter((appointment) => appointment.startsAt >= now).length;

  return {
    booked: active.length,
    freeLeft: comingSlots - comingBooked,
    percent: percentOf(active.length, allSlots),
    cancelled: appointments.length - active.length,
    attended: active.filter((appointment) => appointment.hasAttended).length,
    patients: new Set(active.map((appointment) => appointment.patientId)).size,
    byDay: days.map((day) =>
      share(
        day,
        active.filter((appointment) => appointment.startsAt.startsWith(day)).length,
        doctors.length * times.length,
      ),
    ),
    byTime: times.map((time) =>
      share(
        time,
        active.filter((appointment) => appointment.startsAt.slice(11, 16) === time).length,
        doctors.length * days.length,
      ),
    ),
    bySpecialty: specialties
      .map((specialty) =>
        share(
          specialty,
          active.filter((appointment) => specialtyOf.get(appointment.doctorId) === specialty)
            .length,
          doctors.filter((doctor) => doctor.specialty === specialty).length *
            days.length *
            times.length,
        ),
      )
      .sort((a, b) => b.percent - a.percent),
  };
}

export function toCsv(rows: string[][]): string {
  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
}

function csvCell(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

function share(key: string, booked: number, total: number): Share {
  return { key, booked, total, percent: percentOf(booked, total) };
}

function percentOf(part: number, total: number): number {
  return total ? Math.round((part / total) * 100) : 0;
}
