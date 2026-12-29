import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { EMPTY, catchError } from 'rxjs';
import { Notifier } from './notifier';

export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  if (request.method === 'GET') {
    return next(request);
  }

  const notifier = inject(Notifier);

  return next(request).pipe(
    catchError((response: HttpErrorResponse) => {
      notifier.error(response);
      return EMPTY;
    }),
  );
};
