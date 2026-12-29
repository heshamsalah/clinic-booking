import { FormControl, FormGroup } from '@angular/forms';
import { validDateOfBirth, validName, validPhone } from './patient-validators';

const messageOf = (control: FormControl) => control.getError('message');

function phone(country: string, value: string): FormControl {
  const group = new FormGroup({
    country: new FormControl(country),
    phone: new FormControl(value, validPhone),
  });

  group.controls.phone.updateValueAndValidity();
  return group.controls.phone;
}

describe('patient validators', () => {
  it.each([
    ['', 'Required'],
    ['Ali2', 'First name cannot have numbers or symbols.'],
    ['a'.repeat(51), 'First name cannot be longer than 50 characters.'],
    ['Abdul Rahman', undefined],
    ['علي', undefined],
  ])('checks a required name: "%s"', (value, expected) => {
    expect(messageOf(new FormControl(value, validName('First name', true)))).toEqual(
      expected ?? null,
    );
  });

  it('lets the second name stay empty', () => {
    expect(messageOf(new FormControl('', validName('Second name', false)))).toBeNull();
  });

  it.each([
    ['KW', '', 'Required'],
    ['KW', '5123 4567', null],
    ['KW', '٥١٢٣٤٥٦٧', null],
    ['KW', '61234567', 'Phone is not valid for this country.'],
    ['KW', '11234567', 'Phone is not valid for this country.'],
    ['KW', '5123456a', 'Phone is not valid for this country.'],
    ['SA', '512345678', null],
    ['SA', '0512345678', null],
    ['SA', '+966 51 234 5678', null],
    ['SA', '51234567', 'Phone is not valid for this country.'],
    ['SA', '+96551234567', 'Phone is not valid for this country.'],
    ['EG', '1012345678', null],
    ['JM', '8762101234', null],
  ])('checks a phone from %s: "%s"', (country, value, expected) => {
    expect(messageOf(phone(country, value))).toBe(expected);
  });

  it.each([
    ['', 'Required'],
    ['1899-12-31', 'Please enter a valid date of birth.'],
    ['2999-01-01', 'Please enter a valid date of birth.'],
    ['1990-02-31', 'Please enter a valid date of birth.'],
    ['1990--01', 'Please enter a valid date of birth.'],
    ['1990-05-01', null],
  ])('checks a date of birth: "%s"', (value, expected) => {
    expect(messageOf(new FormControl(value, validDateOfBirth))).toBe(expected);
  });
});
