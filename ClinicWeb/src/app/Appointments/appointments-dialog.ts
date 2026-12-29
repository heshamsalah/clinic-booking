import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { Observable, finalize } from 'rxjs';
import { dialCodeOf } from '../Patients/countries';
import { PhoneNumber } from '../Patients/phone-number';
import { hasEveryWord } from '../Search/search';
import { ClinicClock } from '../Shared/clinic-clock';
import { ClinicStore } from '../Shared/clinic-store';
import { hasEnded } from '../Shared/clinic-time';
import { Language } from '../Shared/language';
import { Notifier } from '../Shared/notifier';
import { Screen } from '../Shared/screen';
import { Sheet } from '../Shared/sheet';
import { AppointmentService } from './appointment-service';

@Component({
  selector: 'app-appointments-dialog',
  imports: [PhoneNumber, Sheet],
  templateUrl: './appointments-dialog.html',
  styleUrl: './appointments-dialog.css',
})
export class AppointmentsDialog {
  private readonly appointmentService = inject(AppointmentService);
  private readonly notifier = inject(Notifier);
  private readonly screen = inject(Screen);
  private readonly now = inject(ClinicClock).now;
  private readonly sheet = viewChild.required(Sheet);

  protected readonly store = inject(ClinicStore);
  protected readonly language = inject(Language);
  protected readonly text = this.language.text;
  protected readonly digits = this.language.digits;

  protected readonly showsEveryone = signal(false);
  protected readonly search = signal('');
  protected readonly cancelling = signal<number | null>(null);
  private readonly pickedPage = signal<number | null>(null);

  private readonly rows = computed(() => {
    const doctors = this.showsEveryone() ? this.store.doctors() : this.store.team();

    return this.store
      .appointments()
      .filter((appointment) => appointment.startsAt.startsWith(this.store.date()))
      .flatMap((appointment) => {
        const doctor = doctors.find((item) => item.id === appointment.doctorId);
        const words = `${appointment.patientName} ${dialCodeOf(appointment.patientCountry)}${appointment.patientPhone} ${doctor?.name} ${doctor?.nameArabic}`;

        return doctor && hasEveryWord(words, this.search())
          ? [
              {
                ...appointment,
                time: appointment.startsAt.slice(11, 16),
                doctorName: this.store.nameOf(doctor.id),
                specialty: this.store.specialtyOf(doctor),
                hasDayCome: appointment.startsAt.slice(0, 10) <= this.now().slice(0, 10),
                isFinished: hasEnded(
                  appointment.startsAt,
                  this.now(),
                  this.store.hours().slotMinutes,
                ),
              },
            ]
          : [];
      });
  });

  private readonly pageSize = computed(() => {
    const [rowHeight, spaceAround] = this.screen.isPhone() ? [88, 290] : [50, 210];
    const fitting = Math.floor((this.screen.height() - spaceAround) / rowHeight);

    return Math.max(3, Math.min(10, fitting));
  });

  private readonly page = computed(() => {
    const firstComing = this.rows().findIndex((row) => !row.isFinished);
    const start = Math.floor(Math.max(0, firstComing) / this.pageSize());
    const last = Math.max(0, Math.ceil(this.rows().length / this.pageSize()) - 1);

    return Math.min(this.pickedPage() ?? start, last);
  });

  protected readonly shown = computed(() => {
    const from = this.page() * this.pageSize();
    const to = Math.min(from + this.pageSize(), this.rows().length);
    return { rows: this.rows().slice(from, to), from: from + 1, to, total: this.rows().length };
  });

  protected readonly day = computed(() =>
    this.language.date(this.store.date(), { weekday: 'long', day: 'numeric', month: 'long' }),
  );

  open(): void {
    this.showsEveryone.set(false);
    this.search.set('');
    this.startAgain();
    this.sheet().open();
  }

  protected showEveryone(showsEveryone: boolean): void {
    this.showsEveryone.set(showsEveryone);
    this.startAgain();
  }

  protected find(search: string): void {
    this.search.set(search);
    this.startAgain();
  }

  protected movePage(pages: number): void {
    this.pickedPage.set(this.page() + pages);
    this.cancelling.set(null);
  }

  protected cancel(id: number): void {
    this.cancelling.set(null);
    this.save(this.appointmentService.cancel(id), this.text().cancelled);
  }

  protected setAttended(id: number, name: string, hasAttended: boolean): void {
    const message = hasAttended
      ? this.text().attendedSaved(name)
      : this.text().attendedUndone(name);
    this.save(this.appointmentService.setAttended(id, hasAttended), message);
  }

  private save(request: Observable<void>, message: string): void {
    request.pipe(finalize(() => this.store.reloadAppointments())).subscribe({
      next: () => this.notifier.success(message),
      error: (response: HttpErrorResponse) => this.notifier.error(response),
    });
  }

  private startAgain(): void {
    this.pickedPage.set(null);
    this.cancelling.set(null);
  }
}
