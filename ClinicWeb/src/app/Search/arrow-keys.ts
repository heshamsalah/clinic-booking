import { Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: '[appArrowKeys]',
  host: {
    '(keydown.arrowdown)': 'move($event, 1)',
    '(keydown.arrowup)': 'move($event, -1)',
  },
})
export class ArrowKeys {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  protected move(event: Event, step: number): void {
    const stops = [...this.host.querySelectorAll<HTMLElement>('input, [data-result]')];
    const next = stops.indexOf(document.activeElement as HTMLElement) + step;

    event.preventDefault();
    stops[Math.max(0, Math.min(next, stops.length - 1))]?.focus();
  }
}
