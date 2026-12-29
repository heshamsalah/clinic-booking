import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Language } from '../Shared/language';
import { Notifier } from '../Shared/notifier';
import { BirthDate } from './birth-date';
import { KUWAIT, readPhone } from './countries';
import { CountryPicker } from './country-picker';
import { Patient } from './patient';
import { PatientService } from './patient-service';
import { cleanPhone, validDateOfBirth, validName, validPhone } from './patient-validators';

type FieldName = 'firstName' | 'secondName' | 'lastName' | 'phone' | 'dateOfBirth';

@Component({
  selector: 'app-patient-form',
  imports: [BirthDate, CountryPicker, ReactiveFormsModule],
  templateUrl: './patient-form.html',
  styleUrl: './patient-form.css',
})
export class PatientForm {
  private readonly patientService = inject(PatientService);
  private readonly notifier = inject(Notifier);
  private readonly language = inject(Language);

  readonly saved = output<Patient>();

  protected readonly text = this.language.text;
  protected readonly isSaving = signal(false);
  protected readonly country = signal(KUWAIT);
  protected readonly birthDate = signal('');

  protected readonly names = computed(() => [
    { key: 'firstName' as const, label: this.text().firstName },
    { key: 'secondName' as const, label: this.text().secondName },
    { key: 'lastName' as const, label: this.text().lastName },
  ]);

  protected readonly form = inject(NonNullableFormBuilder).group({
    firstName: ['', validName('First name', true)],
    secondName: ['', validName('Second name', false)],
    lastName: ['', validName('Last name', true)],
    country: [KUWAIT],
    phone: ['', validPhone],
    dateOfBirth: ['', validDateOfBirth],
  });

  start(search: string): void {
    const words = search.trim().split(/\s+/);
    const typed = cleanPhone(search);
    const isPhone = /^\+?\d+$/.test(typed);
    const { country, phone } = readPhone(typed);

    this.form.reset(
      isPhone
        ? { phone, country }
        : {
            firstName: words[0],
            secondName: words.slice(1, -1).join(' '),
            lastName: words.length > 1 ? words.at(-1) : '',
          },
    );
    this.country.set(country);
    this.birthDate.set('');
  }

  protected changeBirthDate(date: string): void {
    this.birthDate.set(date);
    this.form.controls.dateOfBirth.setValue(date);
  }

  protected changeCountry(country: string): void {
    this.country.set(country);
    this.form.controls.country.setValue(country);
    this.form.controls.phone.updateValueAndValidity();
  }

  protected save(): void {
    if (this.isSaving()) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const patient = this.form.getRawValue();

    this.isSaving.set(true);
    this.patientService
      .addPatient({ ...patient, phone: cleanPhone(patient.phone) })
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: (added) => this.saved.emit(added),
        error: (response: HttpErrorResponse) => this.notifier.error(response),
      });
  }

  protected errorOf(name: FieldName): string {
    const control = this.form.controls[name];
    return control.touched ? this.language.message(control.getError('message') ?? '') : '';
  }
}
