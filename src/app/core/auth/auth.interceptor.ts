import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from './auth.service';
import { API_BASE } from '../api/api-base';

/**
 * Compares origins, not prefixes. A prefix check would accept
 * `https://api.example.com.evil.test` for base `https://api.example.com` and
 * leak the bearer token to a third party.
 */
export function isOwnApi(url: string, base: string): boolean {
  try {
    return new URL(url, base).origin === new URL(base).origin;
  } catch {
    return false;
  }
}

/** Attaches the session token to calls that target our API, and only those. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token();

  const outgoing =
    token && isOwnApi(request.url, API_BASE)
      ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : request;

  return next(outgoing).pipe(
    catchError((error: unknown) => {
      // An expired or revoked token would otherwise fail silently on every
      // screen. Drop the session and send the user back to the login screen.
      if (error instanceof HttpErrorResponse && error.status === 401) {
        void auth.logout();
        void router.navigateByUrl('/login', { replaceUrl: true });
      }
      return throwError(() => error);
    }),
  );
};
