import { Injectable, computed, effect, signal } from '@angular/core';
import { toArabicDigits } from './digits';
import { ARABIC_MESSAGES, TEXTS } from './texts';

type LanguageCode = keyof typeof TEXTS;

const SAVED_AS = 'language';
const LOCALES = { en: 'en-GB', ar: 'ar-KW-u-nu-arab' };

@Injectable({ providedIn: 'root' })
export class Language {
  readonly code = signal<LanguageCode>(localStorage.getItem(SAVED_AS) === 'ar' ? 'ar' : 'en');
  readonly text = computed(() => TEXTS[this.code()]);
  readonly digits = (value: string | number) => this.pick(String(value), toArabicDigits(value));

  constructor() {
    effect(() => {
      const code = this.code();
      document.documentElement.lang = code;
      document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
      localStorage.setItem(SAVED_AS, code);
    });
  }

  toggle(): void {
    this.code.update((code) => (code === 'en' ? 'ar' : 'en'));
  }

  pick(english: string, arabic: string): string {
    return this.code() === 'ar' ? arabic : english;
  }

  date(day: string, options: Intl.DateTimeFormatOptions): string {
    const format = new Intl.DateTimeFormat(LOCALES[this.code()], { timeZone: 'UTC', ...options });
    return format.format(new Date(`${day}T00:00:00Z`));
  }

  message(english: string): string {
    return this.pick(english, toArabicDigits(ARABIC_MESSAGES[english] ?? english));
  }
}
