const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

export function toArabicDigits(text: string | number): string {
  return String(text)
    .replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)])
    .replace(/%/g, '٪');
}

export function toLatinDigits(text: string): string {
  return text.replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)));
}
