import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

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
  const token = inject(AuthService).token();

  if (!token || !isOwnApi(request.url, environment.apiUrl)) {
    return next(request);
  }

  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
