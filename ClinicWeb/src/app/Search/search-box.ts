import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { PhoneNumber } from '../Patients/phone-number';
import { Patient } from '../Patients/patient';
import { ClinicStore } from '../Shared/clinic-store';
import { Language } from '../Shared/language';
import { Screen } from '../Shared/screen';
import { ArrowKeys } from './arrow-keys';
import { findDoctors, findPatients, initialsOf } from './search';

@Component({
  selector: 'app-search-box',
  imports: [ArrowKeys, PhoneNumber],
  templateUrl: './search-box.html',
  styleUrl: './search-box.css',
  host: {
    '(focusin)': 'isOpen.set(true)',
    '(focusout)': 'closeWhenLeft($event)',
    '(keydown.escape)': 'close()',
  },
})
export class SearchBox {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly language = inject(Language);
  private readonly screenHeight = inject(Screen).height;

  protected readonly store = inject(ClinicStore);
  protected readonly text = this.language.text;
  protected readonly digits = this.language.digits;
  protected readonly initialsOf = initialsOf;

  protected readonly isOpen = signal(false);
  private readonly most = computed(() =>
    Math.max(2, Math.min(5, Math.floor((this.screenHeight() - 230) / 125))),
  );
  protected readonly search = signal('');

  protected readonly doctors = computed(() => {
    const all = this.search().trim() ? this.store.doctors() : this.store.team();
    const found = findDoctors(all, this.search());

    return {
      total: found.length,
      shown: found.slice(0, this.most()).map((doctor) => ({
        id: doctor.id,
        name: this.store.nameOf(doctor.id),
        specialty: this.store.specialtyOf(doctor),
        next: this.nextFree(doctor.id),
      })),
    };
  });

  protected readonly patients = computed(() => {
    const found = findPatients(this.store.patients(), this.search());
    return { total: found.length, shown: found.slice(0, this.most()) };
  });

  protected pickDoctor(id: number): void {
    this.store.focusDoctor(id);
    this.close();
  }

  protected pickPatient(patient: Patient): void {
    this.store.patient.set(patient);
    this.close();
  }

  protected pickFirst(): void {
    const doctor = this.doctors().shown[0];
    const patient = this.patients().shown[0];

    if (doctor) {
      this.pickDoctor(doctor.id);
    } else if (patient) {
      this.pickPatient(patient);
    }
  }

  protected close(): void {
    this.search.set('');
    this.input().nativeElement.blur();
    this.isOpen.set(false);
  }

  protected closeWhenLeft(event: FocusEvent): void {
    if (!this.host.contains(event.relatedTarget as Node | null)) {
      this.isOpen.set(false);
    }
  }

  private nextFree(doctorId: number): string {
    const next = this.store.nextFreeOf(doctorId);

    if (!next) {
      return this.text().full;
    }

    const time = this.digits(next.time);
    const day = this.language.date(next.date, { weekday: 'short', day: 'numeric' });

    return next.date === this.store.date() ? time : `${day}, ${time}`;
  }
}
