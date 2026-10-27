import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { API_ROUTES, apiUrl } from '../api/api-routes';
import { environment } from '../../../environments/environment';
import { TokenStore } from './token-store';
import { asciiShift } from './ascii-shift';
import { interpretLoginResponse, LoginOutcome, normalizeToken } from './login-response';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly store = inject(TokenStore);

  private readonly tokenSignal = signal<string | null>(null);
  private readonly usuarioSignal = signal<string | null>(null);

  readonly token = this.tokenSignal.asReadonly();
  readonly usuario = this.usuarioSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.tokenSignal() !== null);

  /** Runs once at startup, before the first guard evaluation. */
  async restore(): Promise<void> {
    const [stored, usuario] = await Promise.all([this.store.readToken(), this.store.readUsuario()]);

    // A token persisted by an older build may still carry the scheme prefix.
    const token = normalizeToken(stored);
    this.tokenSignal.set(token ?? null);
    this.usuarioSignal.set(usuario);
  }

  async login(usuario: string, clave: string): Promise<LoginOutcome> {
    try {
      const response = await firstValueFrom(
        this.http.post(
          apiUrl(API_ROUTES.login),
          { usuario, clave: asciiShift(clave) },
          { observe: 'response' },
        ),
      );

      const outcome = interpretLoginResponse(response.status, response.body);
      if (outcome.kind === 'session') {
        await this.store.save(outcome.token, usuario);
        this.tokenSignal.set(outcome.token);
        this.usuarioSignal.set(usuario);
      }
      return outcome;
    } catch (error) {
      // A 400 with a business message is a normal answer here, not a crash.
      if (error instanceof HttpErrorResponse) {
        return interpretLoginResponse(error.status, error.error);
      }
      return { kind: 'error', message: 'No se pudo conectar con el servidor.' };
    }
  }

  async logout(): Promise<void> {
    // Signals first: a guard evaluates synchronously right after a 401 redirect,
    // and it must already see an empty session. Persistence can finish after.
    this.tokenSignal.set(null);
    this.usuarioSignal.set(null);
    await this.store.clear();
  }

  apiUrl(): string {
    return environment.apiUrl;
  }
}
