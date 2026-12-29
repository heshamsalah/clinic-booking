import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import { ClinicStore, takenSlots } from '../Shared/clinic-store';
import { openDaysFrom, openDaysOfWeek, weekday } from '../Shared/clinic-time';
import { Language } from '../Shared/language';
import { Sheet } from '../Shared/sheet';
import { AppointmentService } from './appointment-service';

const OPEN_DAYS_IN_MONTH = 21;

@Component({
  selector: 'app-day-calendar',
  imports: [Sheet],
  templateUrl: './day-calendar.html',
  styleUrl: './day-calendar.css',
})
export class DayCalendar {
  private readonly appointmentService = inject(AppointmentService);
  private readonly sheet = viewChild.required(Sheet);
  private readonly months = viewChild.required<ElementRef<HTMLElement>>('months');

  protected readonly store = inject(ClinicStore);
  protected readonly language = inject(Language);
  protected readonly text = this.language.text;

  protected readonly isOpen = signal(false);
  protected readonly shown = signal(0);

  private readonly monthDates = computed(() => {
    const dates = openDaysFrom(
      this.store.firstOpenDay(),
      2 * OPEN_DAYS_IN_MONTH,
      this.store.hours().openDays,
    );
    return [dates.slice(0, OPEN_DAYS_IN_MONTH), dates.slice(OPEN_DAYS_IN_MONTH)];
  });

  private readonly appointmentsRequest = rxResource({
    params: () => (this.isOpen() ? this.monthDates() : undefined),
    stream: ({ params }) =>
      forkJoin(params.map((dates) => this.appointmentService.getAll(dates[0], dates.at(-1)!))),
  });

  protected readonly weekdays = computed(() =>
    openDaysOfWeek(this.store.date(), this.store.hours().openDays).map((date) =>
      this.language.date(date, { weekday: 'short' }),
    ),
  );

  protected readonly calendars = computed(() => {
    const taken = this.appointmentsRequest.hasValue()
      ? takenSlots(this.appointmentsRequest.value().flat())
      : null;

    return this.monthDates().map((dates) => ({
      title: `${this.dayAndMonth(dates[0])} – ${this.dayAndMonth(dates.at(-1)!)}`,
      days: dates.map((date, index) => {
        const free = taken ? this.store.countFree(this.store.team(), date, taken) : 0;
        const isNewMonth = index > 0 && date.slice(0, 7) !== dates[index - 1].slice(0, 7);

        return {
          date,
          number: this.language.date(date, { day: 'numeric' }),
          month: isNewMonth ? this.language.date(date, { month: 'short' }) : '',
          column: this.store.hours().openDays.indexOf(weekday(date)) + 1,
          free,
          full: taken ? this.store.percentFull(date, taken) : 0,
        };
      }),
    }));
  });

  open(): void {
    this.isOpen.set(true);
    this.sheet().open();
    this.months().nativeElement.scrollTo({ left: 0, behavior: 'instant' });
  }

  protected show(index: number): void {
    const months = this.months().nativeElement;
    months.children[index].scrollIntoView({ block: 'nearest', inline: 'start' });
  }

  protected updateShown(): void {
    const months = this.months().nativeElement;
    this.shown.set(Math.abs(months.scrollLeft) > months.clientWidth / 2 ? 1 : 0);
  }

  protected pick(date: string): void {
    this.store.showFrom(date);
    this.sheet().close();
  }

  private dayAndMonth(date: string): string {
    return this.language.date(date, { day: 'numeric', month: 'short' });
  }
}
