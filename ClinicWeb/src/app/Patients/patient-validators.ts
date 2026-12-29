import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { kuwaitNow } from '../Shared/clinic-time';
import { toLatinDigits } from '../Shared/digits';
import { KUWAIT, isPhoneOf } from './countries';

const NAME = /^\p{L}[\p{L}\p{M}.' -]*$/u;
const DIGITS = /^\+?[0-9]+$/;
const MAX_NAME_LENGTH = 50;

const OLDEST_DATE_OF_BIRTH = '1900-01-01';

export function validName(label: string, isRequired: boolean): ValidatorFn {
  return (control: AbstractControl<string>): ValidationErrors | null => {
    const name = control.value.trim();

    if (!name) {
      return isRequired ? { message: 'Required' } : null;
    }

    if (name.length > MAX_NAME_LENGTH) {
      return { message: `${label} cannot be longer than ${MAX_NAME_LENGTH} characters.` };
    }

    return NAME.test(name) ? null : { message: `${label} cannot have numbers or symbols.` };
  };
}

export function validPhone(control: AbstractControl<string>): ValidationErrors | null {
  const phone = cleanPhone(control.value);

  if (!phone) {
    return { message: 'Required' };
  }

  return DIGITS.test(phone) && isPhoneOf(control.parent?.get('country')?.value ?? KUWAIT, phone)
    ? null
    : { message: 'Phone is not valid for this country.' };
}

export function validDateOfBirth(control: AbstractControl<string>): ValidationErrors | null {
  const today = kuwaitNow().slice(0, 10);

  if (!control.value) {
    return { message: 'Required' };
  }

  if (!isRealDate(control.value) || control.value < OLDEST_DATE_OF_BIRTH || control.value > today) {
    return { message: 'Please enter a valid date of birth.' };
  }

  return null;
}

export function cleanPhone(phone: string): string {
  return toLatinDigits(phone).replace(/[\s-]/g, '');
}

function isRealDate(date: string): boolean {
  const time = Date.parse(`${date}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(date);
}
