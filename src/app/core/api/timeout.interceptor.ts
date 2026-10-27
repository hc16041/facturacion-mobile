import { HttpInterceptorFn } from '@angular/common/http';
import { timeout } from 'rxjs';

/**
 * A request that never answers leaves the UI spinning forever: the native HTTP
 * transport can stall without ever resolving (seen with a session token issued
 * by a different environment). Failing after a bounded wait turns that into a
 * message the user can act on.
 */
export const REQUEST_TIMEOUT_MS = 20_000;

export const timeoutInterceptor: HttpInterceptorFn = (request, next) =>
  next(request).pipe(timeout(REQUEST_TIMEOUT_MS));
