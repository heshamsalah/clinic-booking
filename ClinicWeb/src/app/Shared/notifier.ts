import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class Notifier {
  private readonly snackBar = inject(MatSnackBar);

  success(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 4000, panelClass: 'toast-success' });
  }

  error(response: HttpErrorResponse): void {
    this.snackBar.open(this.findMessage(response), 'Close', {
      duration: 6000,
      panelClass: 'toast-error',
    });
  }

  confirm(question: string, action: string): Observable<void> {
    return this.snackBar
      .open(question, action, { duration: 8000, panelClass: 'toast-confirm' })
      .onAction();
  }

  private findMessage(response: HttpErrorResponse): string {
    const problem: ProblemDetails | null = response.error;
    const firstFieldError = Object.values(problem?.errors ?? {})[0]?.[0];

    return problem?.detail ?? firstFieldError ?? 'Something went wrong. Please try again.';
  }
}

interface ProblemDetails {
  detail?: string;
  errors?: Record<string, string[]>;
}
