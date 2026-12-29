import { Component, inject, output, viewChild } from '@angular/core';
import { Language } from '../Shared/language';
import { Sheet } from '../Shared/sheet';
import { Patient } from './patient';
import { PatientForm } from './patient-form';

@Component({
  selector: 'app-patient-dialog',
  imports: [PatientForm, Sheet],
  templateUrl: './patient-dialog.html',
})
export class PatientDialog {
  private readonly sheet = viewChild.required(Sheet);
  private readonly form = viewChild.required(PatientForm);

  protected readonly text = inject(Language).text;

  readonly saved = output<Patient>();

  open(search: string): void {
    this.form().start(search);
    this.sheet().open();
  }

  protected finish(patient: Patient): void {
    this.sheet().close();
    this.saved.emit(patient);
  }
}
