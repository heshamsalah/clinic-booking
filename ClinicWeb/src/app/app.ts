import { Component, computed, inject } from '@angular/core';
import { AnalyticsDialog } from './Analytics/analytics-dialog';
import { AppointmentsDialog } from './Appointments/appointments-dialog';
import { BookingPanel } from './Appointments/booking-panel';
import { Clock } from './Appointments/clock';
import { DayPicker } from './Appointments/day-picker';
import { ProfessionList } from './Doctors/profession-list';
import { SearchBox } from './Search/search-box';
import { ClinicStore } from './Shared/clinic-store';
import { Language } from './Shared/language';
import { Theme } from './Shared/theme';

@Component({
  selector: 'app-root',
  imports: [
    AnalyticsDialog,
    AppointmentsDialog,
    BookingPanel,
    Clock,
    DayPicker,
    ProfessionList,
    SearchBox,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly store = inject(ClinicStore);
  protected readonly language = inject(Language);
  protected readonly theme = inject(Theme);
  protected readonly text = this.language.text;

  protected readonly bookedTitle = computed(() => {
    const options = { weekday: 'long', day: 'numeric', month: 'long' } as const;
    return `${this.store.teamLabel()}, ${this.language.date(this.store.date(), options)}`;
  });

  protected readonly bookedCount = computed(() => {
    const team = this.store.team().map((doctor) => doctor.id);

    return this.store
      .appointments()
      .filter(
        (appointment) =>
          appointment.startsAt.startsWith(this.store.date()) && team.includes(appointment.doctorId),
      ).length;
  });
}
