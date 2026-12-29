import { Injectable, effect, signal } from '@angular/core';

const SAVED_AS = 'theme';

@Injectable({ providedIn: 'root' })
export class Theme {
  readonly isDark = signal(this.startsDark());

  constructor() {
    effect(() => {
      const theme = this.isDark() ? 'dark' : 'light';
      document.documentElement.dataset['theme'] = theme;
      localStorage.setItem(SAVED_AS, theme);
    });
  }

  toggle(): void {
    this.isDark.update((isDark) => !isDark);
  }

  private startsDark(): boolean {
    const saved = localStorage.getItem(SAVED_AS);
    return saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  }
}
