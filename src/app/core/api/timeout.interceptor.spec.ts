import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { timeoutInterceptor, REQUEST_TIMEOUT_MS } from './timeout.interceptor';

describe('timeoutInterceptor', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([timeoutInterceptor])),
        provideHttpClientTesting(),
      ],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('errors out when the server never answers', () => {
    const http = TestBed.inject(HttpClient);
    const controller = TestBed.inject(HttpTestingController);

    let failed = false;
    http.get('/slow').subscribe({ error: () => (failed = true) });

    // the request is issued but never flushed
    controller.expectOne('/slow');
    vi.advanceTimersByTime(REQUEST_TIMEOUT_MS + 1);

    expect(failed).toBe(true);
    controller.verify();
  });

  it('lets a prompt answer through untouched', () => {
    const http = TestBed.inject(HttpClient);
    const controller = TestBed.inject(HttpTestingController);

    let received: unknown;
    http.get('/fast').subscribe((body) => (received = body));

    controller.expectOne('/fast').flush({ ok: true });
    vi.advanceTimersByTime(REQUEST_TIMEOUT_MS + 1);

    expect(received).toEqual({ ok: true });
  });
});
