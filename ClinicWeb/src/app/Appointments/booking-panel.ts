import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { finalize } from 'rxjs';
import { PatientPicker } from '../Patients/patient-picker';
import { initialsOf } from '../Search/search';
import { ClinicStore } from '../Shared/clinic-store';
import { Language } from '../Shared/language';
import { Notifier } from '../Shared/notifier';
import { Screen } from '../Shared/screen';
import { AppointmentService } from './appointment-service';

@Component({
  selector: 'app-booking-panel',
  imports: [PatientPicker],
  templateUrl: './booking-panel.html',
  styleUrl: './booking-panel.css',
})
export class BookingPanel {
  private readonly appointmentService = inject(AppointmentService);
  private readonly notifier = inject(Notifier);
  private readonly screenHeight = inject(Screen).height;

  private readonly language = inject(Language);

  protected readonly store = inject(ClinicStore);
  protected readonly text = this.language.text;
  protected readonly digits = this.language.digits;
  protected readonly initialsOf = initialsOf;
  protected readonly patientPicker = viewChild.required(PatientPicker);

  protected readonly isBooking = signal(false);
  private readonly pickedDoctorId = signal<number | null>(null);
  private readonly page = signal(0);

  protected readonly day = computed(() =>
    this.language.date(this.store.date(), { weekday: 'long', day: 'numeric', month: 'long' }),
  );

  protected readonly shown = computed(() => {
    const free = this.store.freeDoctors();
    const size = this.screenHeight() < 700 ? 2 : this.screenHeight() < 820 ? 3 : 4;
    const pages = Math.max(1, Math.ceil(free.length / size));
    const from = (this.page() % pages) * size;

    return {
      doctors: free
        .slice(from, from + size)
        .map((doctor) => ({ id: doctor.id, name: this.store.nameOf(doctor.id) })),
      hasMore: pages > 1,
    };
  });

  protected readonly doctorId = computed(() => {
    const free = this.store.freeDoctors();
    const picked = free.find((doctor) => doctor.id === this.pickedDoctorId());
    return (picked ?? free[0])?.id ?? null;
  });

  protected readonly canBook = computed(
    () =>
      this.doctorId() !== null &&
      this.store.patient() !== null &&
      !this.store.patientTimes().includes(this.store.slot()?.time ?? '') &&
      !this.isBooking(),
  );

  protected pickDoctor(id: number): void {
    this.pickedDoctorId.set(id);
  }

  protected showMore(): void {
    this.page.update((page) => page + 1);
  }

  protected book(): void {
    const doctorId = this.doctorId();
    const patient = this.store.patient();
    const slot = this.store.slot();

    if (!this.canBook() || doctorId === null || !patient || !slot) {
      return;
    }

    this.isBooking.set(true);
    this.appointmentService
      .book({ doctorId, patientId: patient.id, startsAt: slot.startsAt })
      .pipe(
        finalize(() => {
          this.isBooking.set(false);
          this.store.reloadAppointments();
        }),
      )
      .subscribe({
        next: (appointment) => {
          this.notifier.success(this.text().booked(appointment.patientName));
          this.store.patient.set(null);
        },
        error: (response: HttpErrorResponse) => this.notifier.error(response),
      });
  }
}
