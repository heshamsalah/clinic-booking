import { Component, computed, inject, linkedSignal, model } from '@angular/core';
import { toLatinDigits } from '../Shared/digits';
import { Language } from '../Shared/language';

@Component({
  selector: 'app-birth-date',
  templateUrl: './birth-date.html',
  styleUrl: './birth-date.css',
})
export class BirthDate {
  private readonly language = inject(Language);

  readonly date = model.required<string>();

  protected readonly text = this.language.text;
  protected readonly digits = this.language.digits;

  protected readonly parts = linkedSignal(() => {
    const [year = '', month = '', day = ''] = this.date().split('-');
    return { day, month, year };
  });

  protected readonly months = computed(() =>
    Array.from({ length: 12 }, (_, index) => {
      const value = String(index + 1).padStart(2, '0');
      return { value, name: this.language.date(`2000-${value}-01`, { month: 'long' }) };
    }),
  );

  protected change(part: 'day' | 'month' | 'year', value: string): void {
    const parts = { ...this.parts(), [part]: toLatinDigits(value).trim() };
    const isEmpty = !parts.day && !parts.month && !parts.year;

    this.date.set(isEmpty ? '' : `${parts.year}-${parts.month}-${parts.day.padStart(2, '0')}`);
    this.parts.set(parts);
  }
}
