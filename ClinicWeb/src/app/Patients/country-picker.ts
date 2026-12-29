import {
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ArrowKeys } from '../Search/arrow-keys';
import { hasEveryWord } from '../Search/search';
import { Language } from '../Shared/language';
import { COUNTRIES, KUWAIT, dialCodeOf, flagOf } from './countries';

@Component({
  selector: 'app-country-picker',
  imports: [ArrowKeys],
  templateUrl: './country-picker.html',
  styleUrl: './country-picker.css',
})
export class CountryPicker {
  private readonly language = inject(Language);
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('button');
  private readonly input = viewChild<ElementRef<HTMLInputElement>>('input');

  readonly country = model.required<string>();

  protected readonly text = this.language.text;
  protected readonly digits = this.language.digits;
  protected readonly dialCodeOf = dialCodeOf;
  protected readonly flagOf = flagOf;

  protected readonly isOpen = signal(false);
  protected readonly search = signal('');

  private readonly all = computed(() => {
    const names = new Intl.DisplayNames([this.language.code()], { type: 'region' });

    return COUNTRIES.map((code) => ({
      code,
      name: names.of(code) ?? code,
      dialCode: dialCodeOf(code),
      flag: flagOf(code),
    })).sort((a, b) =>
      a.code === KUWAIT ? -1 : b.code === KUWAIT ? 1 : a.name.localeCompare(b.name),
    );
  });

  protected readonly found = computed(() => {
    return this.all().filter((item) =>
      hasEveryWord(`${item.name} ${item.code} ${item.dialCode}`, this.search()),
    );
  });

  constructor() {
    effect(() => this.input()?.nativeElement.focus());
  }

  protected open(): void {
    this.search.set('');
    this.isOpen.set(true);
  }

  protected pick(code: string | undefined): void {
    if (code) {
      this.country.set(code);
      this.close();
    }
  }

  protected close(event?: Event): void {
    event?.preventDefault();
    this.isOpen.set(false);
    this.button().nativeElement.focus();
  }
}
