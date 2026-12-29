import { Injectable, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Appointment, ClinicHours } from '../Appointments/appointment';
import { AppointmentService } from '../Appointments/appointment-service';
import { Doctor } from '../Doctors/doctor';
import { DoctorService } from '../Doctors/doctor-service';
import { Patient } from '../Patients/patient';
import { PatientService } from '../Patients/patient-service';
import { ClinicClock } from './clinic-clock';
import { firstOpenDay, openDaysFrom } from './clinic-time';
import { Language } from './language';

const DAYS_SHOWN = 5;
const HOURS_NOT_LOADED: ClinicHours = {
  times: [],
  openDays: [0, 1, 2, 3, 4, 5, 6],
  slotMinutes: 0,
  lastDay: '9999-12-31',
};

@Injectable({ providedIn: 'root' })
export class ClinicStore {
  private readonly doctorService = inject(DoctorService);
  private readonly appointmentService = inject(AppointmentService);
  private readonly patientService = inject(PatientService);
  private readonly language = inject(Language);
  private readonly now = inject(ClinicClock).now;

  private readonly pickedSpecialty = signal<string | null>(null);
  private readonly pickedFirstDay = signal<string | null>(null);
  private readonly pickedDate = signal<string | null>(null);
  private readonly pickedTime = signal<string | null>(null);
  private readonly focusedDoctorId = signal<number | null>(null);

  readonly patient = signal<Patient | null>(null);

  private readonly doctorsRequest = rxResource({ stream: () => this.doctorService.getDoctors() });
  private readonly hoursRequest = rxResource({ stream: () => this.appointmentService.getHours() });
  private readonly patientsRequest = rxResource({
    stream: () => this.patientService.getPatients(),
  });

  readonly doctors = computed(() =>
    this.doctorsRequest.hasValue() ? this.doctorsRequest.value() : [],
  );

  readonly patients = computed(() =>
    this.patientsRequest.hasValue() ? this.patientsRequest.value() : [],
  );

  readonly hours = computed(() =>
    this.hoursRequest.hasValue() ? this.hoursRequest.value() : HOURS_NOT_LOADED,
  );

  readonly times = computed(() => this.hours().times);

  readonly firstOpenDay = computed(
    () => openDaysFrom(this.now().slice(0, 10), 1, this.hours().openDays)[0],
  );

  private readonly nextBookingDay = computed(() =>
    firstOpenDay(this.now(), this.times().at(-1) ?? '', this.hours().openDays),
  );

  readonly days = computed(() =>
    openDaysFrom(
      this.pickedFirstDay() ?? this.firstOpenDay(),
      DAYS_SHOWN,
      this.hours().openDays,
    ).filter((day) => day <= this.hours().lastDay),
  );

  readonly date = computed(() => {
    const day = this.pickedDate() ?? this.nextBookingDay();
    return this.days().includes(day) ? day : this.days()[0];
  });

  private readonly appointmentsRequest = rxResource({
    params: () =>
      this.times().length ? { from: this.days()[0], to: this.days().at(-1)! } : undefined,
    stream: ({ params }) => this.appointmentService.getAll(params.from, params.to),
  });

  readonly isLoaded = computed(
    () => this.doctors().length > 0 && this.appointmentsRequest.hasValue(),
  );

  readonly loadFailed = computed(
    () =>
      !!this.doctorsRequest.error() ||
      !!this.patientsRequest.error() ||
      !!this.hoursRequest.error() ||
      !!this.appointmentsRequest.error(),
  );

  readonly appointments = computed(() =>
    this.appointmentsRequest.hasValue()
      ? this.appointmentsRequest.value().filter((appointment) => !appointment.isCancelled)
      : [],
  );

  readonly patientTimes = computed(() =>
    this.appointments()
      .filter(
        (appointment) =>
          appointment.patientId === this.patient()?.id &&
          appointment.startsAt.startsWith(this.date()),
      )
      .map((appointment) => appointment.startsAt.slice(11, 16)),
  );

  private readonly taken = computed(() => takenSlots(this.appointments()));

  readonly specialty = computed(() => this.pickedSpecialty() ?? this.specialtyNames()[0] ?? '');

  readonly focusedDoctor = computed(() =>
    this.doctors().find((doctor) => doctor.id === this.focusedDoctorId()),
  );

  readonly team = computed(() => {
    const focused = this.focusedDoctor();
    return focused
      ? [focused]
      : this.doctors().filter((doctor) => doctor.specialty === this.specialty());
  });

  readonly slots = computed(() =>
    this.times().map((time) => {
      const startsAt = `${this.date()}T${time}:00`;
      return {
        time,
        startsAt,
        isPast: startsAt < this.now(),
        free: this.freeDoctorsAt(this.team(), startsAt).length,
      };
    }),
  );

  readonly slot = computed(() => {
    const open = this.slots().filter((slot) => !slot.isPast);

    return (
      open.find((slot) => slot.time === this.pickedTime()) ??
      open.find((slot) => slot.free) ??
      open[0]
    );
  });

  readonly freeDoctors = computed(() => {
    const slot = this.slot();
    const free = slot ? this.freeDoctorsAt(this.team(), slot.startsAt) : [];

    return [...free].sort(
      (a, b) => this.countFree([b], this.date()) - this.countFree([a], this.date()),
    );
  });

  readonly specialties = computed(() => {
    const slot = this.slot();

    return this.specialtyNames().map((name) => {
      const doctors = this.doctors().filter((doctor) => doctor.specialty === name);
      return {
        name,
        label: this.specialtyOf(doctors[0]),
        free: slot ? this.freeDoctorsAt(doctors, slot.startsAt).length : 0,
        total: doctors.length,
      };
    });
  });

  readonly specialtyLabel = computed(() =>
    this.team().length ? this.specialtyOf(this.team()[0]) : '',
  );

  readonly teamLabel = computed(() => {
    const focused = this.focusedDoctor();
    return focused ? this.nameOf(focused.id) : this.specialtyLabel();
  });

  private readonly specialtyNames = computed(() =>
    [...new Set(this.doctors().map((doctor) => doctor.specialty))].sort(),
  );

  selectSpecialty(name: string): void {
    this.pickedSpecialty.set(name);
    this.focusedDoctorId.set(null);
  }

  focusDoctor(id: number): void {
    const doctor = this.doctors().find((item) => item.id === id);
    const next = this.nextFreeOf(id);

    this.pickedSpecialty.set(doctor?.specialty ?? null);
    this.focusedDoctorId.set(id);

    if (next) {
      this.pickedDate.set(next.date);
      this.pickedTime.set(next.time);
    }
  }

  nextFreeOf(doctorId: number): { date: string; time: string } | undefined {
    return this.days()
      .flatMap((date) =>
        this.times().map((time) => ({ date, time, startsAt: `${date}T${time}:00` })),
      )
      .find(
        ({ startsAt }) => startsAt >= this.now() && !this.taken().has(slotKey(doctorId, startsAt)),
      );
  }

  selectDate(date: string): void {
    this.pickedDate.set(date);
  }

  showFrom(date: string | null): void {
    this.pickedFirstDay.set(date);
    this.pickedDate.set(date);
  }

  selectTime(time: string): void {
    this.pickedTime.set(time);
  }

  countFree(doctors: Doctor[], date: string, taken = this.taken()): number {
    return this.times()
      .map((time) => `${date}T${time}:00`)
      .filter((startsAt) => startsAt >= this.now())
      .reduce((sum, startsAt) => sum + this.freeDoctorsAt(doctors, startsAt, taken).length, 0);
  }

  percentFull(date: string, taken = this.taken()): number {
    const all = this.times().flatMap((time) =>
      this.team().map((doctor) => slotKey(doctor.id, `${date}T${time}:00`)),
    );
    const booked = all.filter((slot) => taken.has(slot));

    return all.length ? Math.round((100 * booked.length) / all.length) : 0;
  }

  nameOf(doctorId: number): string {
    const doctor = this.doctors().find((item) => item.id === doctorId);
    return doctor ? this.language.pick(doctor.name, doctor.nameArabic) : '';
  }

  specialtyOf(doctor: Doctor): string {
    return this.language.pick(doctor.specialty, doctor.specialtyArabic);
  }

  reload(): void {
    this.doctorsRequest.reload();
    this.patientsRequest.reload();
    this.hoursRequest.reload();
    this.appointmentsRequest.reload();
  }

  showPatient(patient: Patient | null): void {
    this.patient.set(patient);
    this.patientsRequest.reload();
  }

  reloadAppointments(): void {
    this.appointmentsRequest.reload();
  }

  private freeDoctorsAt(doctors: Doctor[], startsAt: string, taken = this.taken()): Doctor[] {
    return doctors.filter((doctor) => !taken.has(slotKey(doctor.id, startsAt)));
  }
}

export function takenSlots(appointments: Appointment[]): Set<string> {
  return new Set(
    appointments
      .filter((appointment) => !appointment.isCancelled)
      .map((appointment) => slotKey(appointment.doctorId, appointment.startsAt)),
  );
}

function slotKey(doctorId: number, startsAt: string): string {
  return `${doctorId} ${startsAt}`;
}
