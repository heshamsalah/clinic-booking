import { toArabicDigits, toLatinDigits } from './digits';

describe('digits', () => {
  it('changes digits to Arabic and back', () => {
    expect(toArabicDigits('13:30')).toBe('١٣:٣٠');
    expect(toArabicDigits('45%')).toBe('٤٥٪');
    expect(toLatinDigits('٥١٢٣٤٥٦٧')).toBe('51234567');
  });
});
