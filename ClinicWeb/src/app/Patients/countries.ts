import {
  CountryCode,
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
} from 'libphonenumber-js/max';

export const KUWAIT = 'KW';
export const COUNTRIES: string[] = getCountries();

export function dialCodeOf(country: string): string {
  return getCountryCallingCode(country as CountryCode);
}

export function flagOf(country: string): string {
  return [...country].map((letter) => String.fromCodePoint(letter.charCodeAt(0) + 127397)).join('');
}

export function isPhoneOf(country: string, phone: string): boolean {
  const number = parsePhoneNumberFromString(phone, country as CountryCode);
  return !!number?.isValid() && number.countryCallingCode === dialCodeOf(country);
}

export function formatPhone(phone: string, country: string): string {
  const number = parsePhoneNumberFromString(phone, country as CountryCode);
  return number?.formatInternational() ?? `+${dialCodeOf(country)} ${phone}`;
}

export function readPhone(text: string): { country: string; phone: string } {
  const number = parsePhoneNumberFromString(text);

  return number?.country
    ? { country: number.country, phone: number.nationalNumber }
    : { country: KUWAIT, phone: text };
}
