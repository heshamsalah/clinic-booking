import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { kuwaitNow } from '../shared/clinic-time';
import { Notifier } from '../shared/notifier';
import { Patient } from './patient';
import { PatientService } from './patient-service';
import {
  OLDEST_DATE_OF_BIRTH,
  validDateOfBirth,
  validName,
  validPhone,
} from './patient-validators';

@Component({
  selector: 'app-patient-form',
  imports: [ReactiveFormsModule],
  templateUrl: './patient-form.html',
  styleUrl: './patient-form.css',
})
export class PatientForm {
  private readonly patientService = inject(PatientService);
  private readonly notifier = inject(Notifier);

  readonly saved = output<Patient>();

  protected readonly isSaving = signal(false);
  protected readonly oldestDate = OLDEST_DATE_OF_BIRTH;
  protected readonly today = kuwaitNow().slice(0, 10);

  protected readonly form = inject(NonNullableFormBuilder).group({
    fullName: ['', validName],
    phone: ['', validPhone],
    dateOfBirth: ['', validDateOfBirth],
  });

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.patientService
      .addPatient(this.form.getRawValue())
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: (patient) => this.saved.emit(patient),
        error: (response: HttpErrorResponse) => this.notifier.error(response),
      });
  }

  protected errorOf(name: 'fullName' | 'phone' | 'dateOfBirth'): string {
    const control = this.form.controls[name];
    return control.touched ? (control.getError('message') ?? '') : '';
  }
}
