import { AbstractControl, ValidationErrors } from '@angular/forms';
import { kuwaitNow } from '../Shared/clinic-time';

const NAME = /^\p{L}[\p{L}\p{M}.'-]*( +\p{L}[\p{L}\p{M}.'-]*)+$/u;
const PHONE = /^[24569][0-9]{7}$/;
const MAX_NAME_LENGTH = 100;

export const OLDEST_DATE_OF_BIRTH = '1900-01-01';

export function validName(control: AbstractControl<string>): ValidationErrors | null {
  const name = control.value.trim();

  if (!name) {
    return { message: 'Full name is required.' };
  }

  if (name.length > MAX_NAME_LENGTH) {
    return { message: 'Full name cannot be longer than 100 characters.' };
  }

  if (!NAME.test(name)) {
    return { message: 'Please enter a first and last name, with no numbers or symbols.' };
  }

  return null;
}

export function validPhone(control: AbstractControl<string>): ValidationErrors | null {
  if (!control.value) {
    return { message: 'Phone is required.' };
  }

  if (!PHONE.test(control.value)) {
    return { message: 'Phone must be 8 digits and start with 2, 4, 5, 6 or 9.' };
  }

  return null;
}

export function validDateOfBirth(control: AbstractControl<string>): ValidationErrors | null {
  const today = kuwaitNow().slice(0, 10);

  if (!control.value) {
    return { message: 'Date of birth is required.' };
  }

  if (control.value < OLDEST_DATE_OF_BIRTH || control.value > today) {
    return { message: 'Please enter a valid date of birth.' };
  }

  return null;
}
