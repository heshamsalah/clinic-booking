import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Screen {
  readonly height = signal(innerHeight);
  readonly isPhone = signal(innerWidth <= 720);

  constructor() {
    addEventListener('resize', () => {
      this.height.set(innerHeight);
      this.isPhone.set(innerWidth <= 720);
    });
  }
}
