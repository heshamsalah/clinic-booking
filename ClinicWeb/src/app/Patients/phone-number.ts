import { Component, inject, input } from '@angular/core';
import { Language } from '../Shared/language';
import { flagOf, formatPhone } from './countries';

@Component({
  selector: 'app-phone-number',
  template: `
    <span class="flag" aria-hidden="true">{{ flagOf(country()) }}</span>
    <bdo dir="ltr">{{ digits(formatPhone(phone(), country())) }}</bdo>
  `,
  styles: `
    :host {
      white-space: nowrap;
    }
  `,
})
export class PhoneNumber {
  readonly country = input.required<string>();
  readonly phone = input.required<string>();

  protected readonly digits = inject(Language).digits;
  protected readonly flagOf = flagOf;
  protected readonly formatPhone = formatPhone;
}
