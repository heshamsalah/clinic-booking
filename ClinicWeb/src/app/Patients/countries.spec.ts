import { COUNTRIES, dialCodeOf, flagOf, formatPhone, readPhone } from './countries';

describe('countries', () => {
  it('has a code and a flag for every country', () => {
    expect(COUNTRIES.length).toBeGreaterThan(240);
    expect(COUNTRIES.every((country) => /^\d{1,4}$/.test(dialCodeOf(country)))).toBe(true);
    expect(flagOf('KW')).toBe('🇰🇼');
  });

  it('finds the country of a phone with its key', () => {
    expect(readPhone('+966512345678')).toEqual({ country: 'SA', phone: '512345678' });
    expect(readPhone('51234567')).toEqual({ country: 'KW', phone: '51234567' });
  });

  it.each([
    ['51234567', 'KW', '+965 512 34567'],
    ['512345678', 'SA', '+966 51 234 5678'],
    ['9876543210', 'IN', '+91 98765 43210'],
  ])('shows %s from %s as %s', (phone, country, expected) => {
    expect(formatPhone(phone, country)).toBe(expected);
  });
});
