import { Component, computed, inject } from '@angular/core';
import { ClinicClock } from '../Shared/clinic-clock';
import { ClinicStore } from '../Shared/clinic-store';
import { Language } from '../Shared/language';
import { DayCalendar } from './day-calendar';

@Component({
  selector: 'app-day-picker',
  imports: [DayCalendar],
  templateUrl: './day-picker.html',
  styleUrl: './day-picker.css',
})
export class DayPicker {
  protected readonly store = inject(ClinicStore);
  protected readonly language = inject(Language);
  protected readonly text = this.language.text;
  private readonly now = inject(ClinicClock).now;

  protected readonly days = computed(() =>
    this.store.days().map((date) => {
      const free = this.store.countFree(this.store.team(), date);

      return {
        date,
        name:
          date === this.now().slice(0, 10)
            ? this.text().today
            : this.language.date(date, { weekday: 'short' }),
        number: this.language.date(date, { day: 'numeric' }),
        month: this.language.date(date, { month: 'short' }),
        free,
        full: this.store.percentFull(date),
      };
    }),
  );

  protected readonly isAhead = computed(() => this.store.days()[0] !== this.store.firstOpenDay());
}
