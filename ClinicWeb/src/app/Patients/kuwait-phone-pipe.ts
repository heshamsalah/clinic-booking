import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'kuwaitPhone' })
export class KuwaitPhonePipe implements PipeTransform {
  transform(phone: string): string {
    return `+965 ${phone.slice(0, 4)} ${phone.slice(4)}`;
  }
}
