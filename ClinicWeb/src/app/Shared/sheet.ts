import { Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: 'dialog[appSheet]',
  exportAs: 'sheet',
  host: { class: 'sheet', '(click)': 'closeFromOutside($event)' },
})
export class Sheet {
  private readonly dialog: HTMLDialogElement = inject(ElementRef).nativeElement;

  open(): void {
    this.dialog.showModal();
  }

  close(): void {
    this.dialog.close();
  }

  protected closeFromOutside(event: Event): void {
    if (event.target === this.dialog) {
      this.close();
    }
  }
}
