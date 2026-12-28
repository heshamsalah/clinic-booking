import { Injectable, signal } from '@angular/core';
import { kuwaitNow } from './clinic-time';

const REFRESH_EVERY = 30_000;

@Injectable({ providedIn: 'root' })
export class ClinicClock {
  readonly now = signal(kuwaitNow());

  constructor() {
    setInterval(() => this.now.set(kuwaitNow()), REFRESH_EVERY);
  }
}
