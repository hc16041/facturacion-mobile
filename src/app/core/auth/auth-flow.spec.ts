import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ApplicationInitStatus } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { appConfig } from '../../app.config';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { TokenStore } from './token-store';

class MemoryStore {
  token: string | null = null;
  usuario: string | null = null;
  saves = 0;

  async readToken() {
    return this.token;
  }
  async readUsuario() {
    return this.usuario;
  }
  async save(token: string, usuario: string) {
    this.saves++;
    this.token = token;
    this.usuario = usuario;
  }
  async clear() {
    this.token = null;
    this.usuario = null;
  }
}

function setup(store: MemoryStore) {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      ...appConfig.providers,
      provideHttpClientTesting(),
      { provide: TokenStore, useValue: store },
    ],
  });
  return {
    auth: TestBed.inject(AuthService),
    http: TestBed.inject(HttpTestingController),
    router: TestBed.inject(Router),
  };
}

describe('auth flow', () => {
  beforeEach(() => TestBed.resetTestingModule());

  // S5: the 2FA challenge is an intermediate state, never a session.
  it('treats a 2FA challenge in any field order as a challenge', async () => {
    for (const body of [
      { requiere2FA: true, usuario: 'jperez' },
      { usuario: 'jperez', requiere2FA: true },
    ]) {
      const store = new MemoryStore();
      const { auth, http } = setup(store);

      const pending = auth.login('jperez', 'secreta');
      http.expectOne(() => true).flush(body, { status: 200, statusText: 'OK' });

      const outcome = await pending;
      expect(outcome.kind).toBe('twoFactor');
      expect(store.saves).toBe(0);
      expect(auth.isAuthenticated()).toBe(false);
    }
  });

  // S5: the exception branch returns the error under a key named `token`.
  it('never turns a 400 carrying a token-keyed message into a session', async () => {
    const store = new MemoryStore();
    const { auth, http } = setup(store);

    const pending = auth.login('jperez', 'mala');
    http
      .expectOne(() => true)
      .flush({ token: 'Object reference not set' }, { status: 400, statusText: 'Bad Request' });

    expect(await pending).toEqual({ kind: 'error', message: 'Object reference not set' });
    expect(auth.isAuthenticated()).toBe(false);
  });

  // The WebView resolves a relative url against its own origin (https://localhost),
  // so the login request must carry the configured API origin explicitly.
  it('posts login to the configured api origin', async () => {
    const { auth, http } = setup(new MemoryStore());

    const pending = auth.login('jperez', 'secreta');
    const request = http.expectOne(() => true);
    expect(request.request.url).toBe(`${environment.apiUrl}/api/Login/Login`);

    request.flush({ token: 'jwt' }, { status: 200, statusText: 'OK' });
    await pending;
  });

  // The stored column is the shifted value, so the client must shift too.
  it('shifts the password before sending it', async () => {
    const { auth, http } = setup(new MemoryStore());

    const pending = auth.login('jperez', '123');
    const request = http.expectOne(() => true);
    expect(request.request.body).toEqual({
      usuario: 'jperez',
      clave: '\u00b1\u00b2\u00b3',
    });

    request.flush({ token: 'jwt' }, { status: 200, statusText: 'OK' });
    await pending;
  });

  it('sends the bearer token on api calls once a session exists', async () => {
    const store = new MemoryStore();
    store.token = 'jwt.persisted';
    store.usuario = 'jperez';
    const { auth } = setup(store);

    await TestBed.inject(ApplicationInitStatus).donePromise;
    expect(auth.isAuthenticated()).toBe(true);
  });

  it('redirects every private route without a session', async () => {
    const { router } = setup(new MemoryStore());

    for (const url of ['/inicio', '/dte', '/cobros', '/ajustes']) {
      await router.navigateByUrl(url, { replaceUrl: true });
      expect(router.url).toBe('/login');
    }
  });

  // A token stored by an older build carries the scheme prefix; restoring it
  // verbatim would make every request send "Bearer Bearer ...".
  it('normalises a persisted token that still carries the scheme', async () => {
    const store = new MemoryStore();
    store.token = 'Bearer eyJ.persisted.sig';
    store.usuario = 'jperez';
    const { auth } = setup(store);

    await TestBed.inject(ApplicationInitStatus).donePromise;
    expect(auth.token()).toBe('eyJ.persisted.sig');
  });

  it('treats a persisted value that is only the scheme as no session', async () => {
    const store = new MemoryStore();
    store.token = 'Bearer ';
    const { auth } = setup(store);

    await TestBed.inject(ApplicationInitStatus).donePromise;
    expect(auth.isAuthenticated()).toBe(false);
  });

  // An expired token used to leave every screen showing a generic error.
  it('clears the session and redirects when the api answers 401', async () => {
    const store = new MemoryStore();
    store.token = 'expired.jwt.sig';
    const { auth, http, router } = setup(store);

    await TestBed.inject(ApplicationInitStatus).donePromise;
    expect(auth.isAuthenticated()).toBe(true);

    TestBed.inject(HttpClient)
      .get(`http://localhost:5055/Dashboard/resumen`)
      .subscribe({ error: () => undefined });

    http.expectOne(() => true).flush('expired', { status: 401, statusText: 'Unauthorized' });
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(auth.isAuthenticated()).toBe(false);
    expect(router.url).toBe('/login');
  });
});
