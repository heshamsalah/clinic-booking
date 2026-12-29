import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Language } from './language';

@Injectable({ providedIn: 'root' })
export class Notifier {
  private readonly snackBar = inject(MatSnackBar);
  private readonly language = inject(Language);

  success(message: string): void {
    this.open(message, 4000, 'toast-success');
  }

  error(response: HttpErrorResponse): void {
    this.open(this.language.message(findMessage(response)), 6000, 'toast-error');
  }

  private open(message: string, duration: number, panelClass: string): void {
    this.snackBar.open(message, this.language.text().close, {
      duration,
      panelClass,
      verticalPosition: 'top',
      direction: this.language.code() === 'ar' ? 'rtl' : 'ltr',
    });
  }
}

function findMessage(response: HttpErrorResponse): string {
  const problem: ProblemDetails | null = response.error;
  const firstFieldError = Object.values(problem?.errors ?? {})[0]?.[0];

  return problem?.detail ?? firstFieldError ?? 'Something went wrong. Please try again.';
}

interface ProblemDetails {
  detail?: string;
  errors?: Record<string, string[]>;
}
