import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AppointmentService } from '../Appointments/appointment-service';
import { formatPhone } from '../Patients/countries';
import { ClinicClock } from '../Shared/clinic-clock';
import { ClinicStore } from '../Shared/clinic-store';
import { hasEnded, openDaysOfMonth, openDaysOfWeek } from '../Shared/clinic-time';
import { Language } from '../Shared/language';
import { Sheet } from '../Shared/sheet';
import { summarize, toCsv } from './analytics';

@Component({
  selector: 'app-analytics-dialog',
  imports: [Sheet],
  templateUrl: './analytics-dialog.html',
  styleUrl: './analytics-dialog.css',
})
export class AnalyticsDialog {
  private readonly appointmentService = inject(AppointmentService);
  private readonly store = inject(ClinicStore);
  private readonly now = inject(ClinicClock).now;
  private readonly sheet = viewChild.required(Sheet);

  protected readonly language = inject(Language);
  protected readonly text = this.language.text;
  protected readonly digits = this.language.digits;

  protected readonly isOpen = signal(false);
  protected readonly isMonth = signal(false);

  private readonly days = computed(() =>
    this.isMonth()
      ? openDaysOfMonth(this.store.date().slice(0, 7), this.store.hours().openDays)
      : openDaysOfWeek(this.store.date(), this.store.hours().openDays),
  );

  protected readonly request = rxResource({
    params: () => (this.isOpen() ? { from: this.days()[0], to: this.days().at(-1)! } : undefined),
    stream: ({ params }) => this.appointmentService.getAll(params.from, params.to),
  });

  protected readonly period = computed(() => {
    const first = this.days()[0];
    const last = this.days().at(-1)!;
    const isOneMonth = first.slice(0, 7) === last.slice(0, 7);
    const from = this.language.date(first, {
      day: 'numeric',
      month: isOneMonth ? undefined : 'long',
    });
    const to = this.language.date(last, { day: 'numeric', month: 'long', year: 'numeric' });
    return `${from} – ${to}`;
  });

  protected readonly summary = computed(() =>
    this.request.hasValue()
      ? summarize(
          this.request.value(),
          this.store.doctors(),
          this.days(),
          this.store.times(),
          this.now(),
        )
      : null,
  );

  protected readonly tiles = computed(() => {
    const summary = this.summary();
    const text = this.text();

    return summary
      ? [
          { name: text.howFull, value: `${summary.percent}%` },
          { name: text.bookedTotal, value: summary.booked },
          { name: text.attended, value: summary.attended },
          { name: text.freeLeft, value: summary.freeLeft },
          { name: text.patients, value: summary.patients },
          { name: text.cancelledTotal, value: summary.cancelled },
        ]
      : [];
  });

  protected readonly mostAtOnce = computed(() =>
    Math.max(1, ...(this.summary()?.byTime.map((time) => time.booked) ?? [])),
  );

  protected readonly dayRange = computed(() => {
    const percents = this.summary()?.byDay.map((day) => day.percent) ?? [0];
    return this.digits(`${Math.min(...percents)}–${Math.max(...percents)}%`);
  });

  open(): void {
    this.isOpen.set(true);
    this.sheet().open();
  }

  protected dayName(date: string): string {
    return this.language.date(
      date,
      this.isMonth() ? { day: 'numeric' } : { weekday: 'short', day: 'numeric' },
    );
  }

  protected specialtyName(specialty: string): string {
    const doctor = this.store.doctors().find((item) => item.specialty === specialty);
    return doctor ? this.store.specialtyOf(doctor) : specialty;
  }

  protected exportCsv(): void {
    const text = this.text();
    const rows = (this.request.value() ?? []).map((appointment) => {
      const [date, time] = appointment.startsAt.split('T');
      const doctor = this.store.doctors().find((item) => item.id === appointment.doctorId)!;
      const status = appointment.isCancelled
        ? text.statusCancelled
        : appointment.hasAttended
          ? text.attended
          : hasEnded(appointment.startsAt, this.now(), this.store.hours().slotMinutes)
            ? text.finished
            : text.statusBooked;

      return [
        date,
        time.slice(0, 5),
        appointment.patientName,
        formatPhone(appointment.patientPhone, appointment.patientCountry),
        this.store.nameOf(doctor.id),
        this.store.specialtyOf(doctor),
        status,
      ];
    });

    const file = new Blob(['\uFEFF', toCsv([text.csvHeaders, ...rows])], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = `appointments-${this.days()[0]}-to-${this.days().at(-1)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }
}
