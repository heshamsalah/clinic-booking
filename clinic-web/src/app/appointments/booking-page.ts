import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize, switchMap } from 'rxjs';
import { Doctor } from '../doctors/doctor';
import { DoctorService } from '../doctors/doctor-service';
import { KuwaitPhonePipe } from '../patients/kuwait-phone-pipe';
import { Patient } from '../patients/patient';
import { PatientForm } from '../patients/patient-form';
import { PatientService } from '../patients/patient-service';
import { ClinicClock } from '../shared/clinic-clock';
import { addDays, firstOpenDay, hasEnded, slotsOf, workWeek } from '../shared/clinic-time';
import { Notifier } from '../shared/notifier';
import { Appointment } from './appointment';
import { AppointmentService } from './appointment-service';

@Component({
  selector: 'app-booking-page',
  imports: [DatePipe, FormsModule, KuwaitPhonePipe, PatientForm],
  templateUrl: './booking-page.html',
  styleUrl: './booking-page.css',
})
export class BookingPage {
  private readonly doctorService = inject(DoctorService);
  private readonly patientService = inject(PatientService);
  private readonly appointmentService = inject(AppointmentService);
  private readonly notifier = inject(Notifier);
  private readonly now = inject(ClinicClock).now;

  private readonly doctorId = signal<number | null>(null);
  private readonly selectedStart = signal<string | null>(null);

  protected readonly day = signal(firstOpenDay(this.now()));
  protected readonly patientId = signal<number | null>(null);
  protected readonly isAddingPatient = signal(false);
  protected readonly isBooking = signal(false);

  private readonly doctorsRequest = rxResource({
    stream: () => this.doctorService.getDoctors(),
  });

  private readonly patientsRequest = rxResource({
    stream: () => this.patientService.getPatients(),
  });

  protected readonly doctors = computed(() =>
    this.doctorsRequest.hasValue() ? this.doctorsRequest.value() : [],
  );

  protected readonly patients = computed(() =>
    this.patientsRequest.hasValue() ? this.patientsRequest.value() : [],
  );

  protected readonly doctor = computed<Doctor | undefined>(
    () => this.doctors().find((doctor) => doctor.id === this.doctorId()) ?? this.doctors()[0],
  );

  private readonly appointmentsRequest = rxResource({
    params: () => {
      const doctor = this.doctor();
      return doctor && { doctorId: doctor.id, date: this.day() };
    },
    stream: ({ params }) => this.appointmentService.getForDoctor(params.doctorId, params.date),
  });

  protected readonly slots = computed(() => {
    if (!this.appointmentsRequest.hasValue()) {
      return [];
    }

    const appointments = this.appointmentsRequest.value();

    return slotsOf(this.day()).map((startsAt) => ({
      startsAt,
      appointment: appointments.find((appointment) => appointment.startsAt === startsAt),
      isPast: startsAt < this.now(),
      isFinished: hasEnded(startsAt, this.now()),
    }));
  });

  protected readonly selectedSlot = computed(() =>
    this.slots().find(
      (slot) => slot.startsAt === this.selectedStart() && !slot.appointment && !slot.isPast,
    ),
  );

  protected readonly firstDay = computed(() => firstOpenDay(this.now()));
  protected readonly weekDays = computed(() => workWeek(this.day()));
  protected readonly canGoBack = computed(() => this.weekDays()[0] > this.firstDay());

  protected readonly loadFailed = computed(
    () =>
      !!this.doctorsRequest.error() ||
      !!this.patientsRequest.error() ||
      !!this.appointmentsRequest.error(),
  );

  protected selectDoctor(id: number): void {
    this.doctorId.set(id);
    this.selectedStart.set(null);
  }

  protected selectDay(day: string): void {
    this.day.set(day);
    this.selectedStart.set(null);
  }

  protected selectSlot(startsAt: string): void {
    this.selectedStart.set(startsAt);
  }

  protected moveWeek(weeks: number): void {
    const sunday = addDays(this.weekDays()[0], weeks * 7);
    this.selectDay(sunday < this.firstDay() ? this.firstDay() : sunday);
  }

  protected usePatient(patient: Patient): void {
    this.notifier.success(`${patient.fullName} was added.`);
    this.patientsRequest.reload();
    this.patientId.set(patient.id);
    this.isAddingPatient.set(false);
  }

  protected reload(): void {
    this.doctorsRequest.reload();
    this.patientsRequest.reload();
    this.appointmentsRequest.reload();
  }

  protected cancel(appointment: Appointment): void {
    this.notifier
      .confirm(`Cancel the appointment of ${appointment.patientName}?`, 'Yes, cancel')
      .pipe(switchMap(() => this.appointmentService.cancel(appointment.id)))
      .subscribe({
        next: () => {
          this.notifier.success('The appointment was cancelled.');
          this.appointmentsRequest.reload();
        },
        error: (response: HttpErrorResponse) => {
          this.notifier.error(response);
          this.appointmentsRequest.reload();
        },
      });
  }

  protected book(): void {
    const doctor = this.doctor();
    const slot = this.selectedSlot();
    const patientId = this.patientId();

    if (!doctor || !slot || patientId === null) {
      return;
    }

    this.isBooking.set(true);
    this.appointmentService
      .book({ doctorId: doctor.id, patientId, startsAt: slot.startsAt })
      .pipe(
        finalize(() => {
          this.isBooking.set(false);
          this.appointmentsRequest.reload();
        }),
      )
      .subscribe({
        next: (appointment) => {
          this.notifier.success(`${appointment.patientName} is booked.`);
          this.selectedStart.set(null);
          this.patientId.set(null);
        },
        error: (response: HttpErrorResponse) => this.notifier.error(response),
      });
  }
}
