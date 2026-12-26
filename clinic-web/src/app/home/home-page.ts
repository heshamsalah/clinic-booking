import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { Appointment } from '../appointments/appointment';
import { AppointmentService } from '../appointments/appointment-service';
import { DoctorService } from '../doctors/doctor-service';
import { KuwaitPhonePipe } from '../patients/kuwait-phone-pipe';
import { ClinicClock } from '../shared/clinic-clock';
import { firstOpenDay, hasEnded, slotsOf } from '../shared/clinic-time';
import { Notifier } from '../shared/notifier';

@Component({
  selector: 'app-home-page',
  imports: [DatePipe, FormsModule, KuwaitPhonePipe, RouterLink],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  private readonly doctorService = inject(DoctorService);
  private readonly appointmentService = inject(AppointmentService);
  private readonly notifier = inject(Notifier);
  private readonly now = inject(ClinicClock).now;

  protected readonly date = signal(firstOpenDay(this.now()));
  protected readonly doctorId = signal<number | null>(null);

  private readonly doctorsRequest = rxResource({
    stream: () => this.doctorService.getDoctors(),
  });

  protected readonly doctors = computed(() =>
    this.doctorsRequest.hasValue() ? this.doctorsRequest.value() : [],
  );

  private readonly appointmentsRequest = rxResource({
    params: () => {
      const doctorIds = this.doctors().map((doctor) => doctor.id);
      return doctorIds.length ? { doctorIds, date: this.date() } : undefined;
    },
    stream: ({ params }) => this.appointmentService.getForDoctors(params.doctorIds, params.date),
  });

  protected readonly isLoaded = computed(() => this.appointmentsRequest.hasValue());

  private readonly appointments = computed(() =>
    this.appointmentsRequest.hasValue() ? this.appointmentsRequest.value() : [],
  );

  protected readonly visibleAppointments = computed(() =>
    this.appointments().filter(
      (appointment) => this.doctorId() === null || appointment.doctorId === this.doctorId(),
    ),
  );

  protected readonly nextAppointments = computed(() => {
    const upcoming = this.appointments().filter(
      (appointment) => appointment.startsAt >= this.now(),
    );

    return upcoming.filter((appointment) => appointment.startsAt === upcoming[0].startsAt);
  });

  protected readonly doctorCards = computed(() =>
    this.doctors().map((doctor) => {
      const booked = this.appointments()
        .filter((appointment) => appointment.doctorId === doctor.id)
        .map((appointment) => appointment.startsAt);

      const freeSlots = slotsOf(this.date()).filter(
        (startsAt) => startsAt >= this.now() && !booked.includes(startsAt),
      );

      return { doctor, initials: initialsOf(doctor.name), freeSlots };
    }),
  );

  protected readonly loadFailed = computed(
    () => !!this.doctorsRequest.error() || !!this.appointmentsRequest.error(),
  );

  protected selectDate(date: string): void {
    if (date) {
      this.date.set(date);
    }
  }

  protected doctorName(id: number): string {
    return this.doctors().find((doctor) => doctor.id === id)?.name ?? '';
  }

  protected isFinished(appointment: Appointment): boolean {
    return hasEnded(appointment.startsAt, this.now());
  }

  protected reload(): void {
    this.doctorsRequest.reload();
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
}

function initialsOf(name: string): string {
  return name
    .replace('Dr. ', '')
    .split(' ')
    .map((word) => word[0])
    .join('');
}
