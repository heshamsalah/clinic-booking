import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { ArrowKeys } from '../Search/arrow-keys';
import { findPatients, initialsOf } from '../Search/search';
import { ClinicStore } from '../Shared/clinic-store';
import { Language } from '../Shared/language';
import { Notifier } from '../Shared/notifier';
import { Sheet } from '../Shared/sheet';
import { PatientService } from './patient-service';
import { PhoneNumber } from './phone-number';
import { Patient } from './patient';
import { PatientDialog } from './patient-dialog';

const MOST_LISTED = 50;

@Component({
  selector: 'app-patient-picker',
  imports: [ArrowKeys, PhoneNumber, PatientDialog, Sheet],
  templateUrl: './patient-picker.html',
  styleUrl: './patient-picker.css',
  host: { '(focusout)': 'closeWhenLeft($event)' },
})
export class PatientPicker {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly notifier = inject(Notifier);
  private readonly patientService = inject(PatientService);
  private readonly language = inject(Language);
  private readonly input = viewChild<ElementRef<HTMLInputElement>>('input');

  protected readonly store = inject(ClinicStore);
  protected readonly text = this.language.text;
  protected readonly initialsOf = initialsOf;
  protected readonly search = signal('');
  protected readonly isOpen = signal(false);

  protected readonly found = computed(() =>
    findPatients(this.store.patients(), this.search()).slice(0, MOST_LISTED),
  );

  focus(): void {
    this.input()?.nativeElement.focus();
  }

  protected pick(patient: Patient | null): void {
    this.store.patient.set(patient);
    this.close();
  }

  protected add(patient: Patient): void {
    this.notifier.success(this.text().added(patient.fullName));
    this.store.showPatient(patient);
    this.close();
  }

  protected remove(patient: Patient): void {
    this.patientService.removePatient(patient.id).subscribe({
      next: () => {
        this.notifier.success(this.text().removed(patient.fullName));
        this.store.showPatient(null);
      },
      error: (response: HttpErrorResponse) => this.notifier.error(response),
    });
  }

  protected close(): void {
    this.search.set('');
    this.isOpen.set(false);
  }

  protected closeWhenLeft(event: FocusEvent): void {
    if (!this.host.contains(event.relatedTarget as Node | null)) {
      this.isOpen.set(false);
    }
  }
}
