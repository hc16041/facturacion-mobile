import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="login" (submit)="submit($event)">
      <h1 class="login__brand">Facturación</h1>
      <p class="login__hint">Ingresá con tu usuario del sistema.</p>

      <label class="login__field">
        <span>Usuario</span>
        <input
          name="usuario"
          autocomplete="username"
          autocapitalize="none"
          spellcheck="false"
          [value]="usuario()"
          (input)="usuario.set($any($event.target).value)"
        />
      </label>

      <label class="login__field">
        <span>Clave</span>
        <input
          name="clave"
          type="password"
          autocomplete="current-password"
          [value]="clave()"
          (input)="clave.set($any($event.target).value)"
        />
      </label>

      @if (error()) {
        <p class="login__error" role="alert">{{ error() }}</p>
      }

      <button class="login__submit" type="submit" [disabled]="busy() || !usuario() || !clave()">
        {{ busy() ? 'Ingresando…' : 'Ingresar' }}
      </button>
    </form>
  `,
  styles: `
    .login {
      display: flex;
      flex-direction: column;
      gap: 16px;
      /* No shell header on this screen, so the form owns the top safe area. */
      padding: calc(var(--safe-top) + 40px) 20px 32px;
      max-width: 420px;
      margin: 0 auto;
    }
    .login__brand {
      margin: 24px 0 0;
      font-size: 1.75rem;
      letter-spacing: -0.02em;
    }
    .login__hint {
      margin: 0 0 8px;
      color: var(--text-muted);
      font-size: 0.9375rem;
    }
    .login__field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 0.8125rem;
      font-weight: 550;
      color: var(--text-muted);
    }
    .login__field input {
      height: 48px;
      padding: 0 14px;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--surface);
      color: var(--text);
      /* 16px prevents iOS from zooming the viewport on focus. */
      font-size: 16px;
      font-family: inherit;
    }
    .login__field input:focus {
      outline: 2px solid var(--accent);
      outline-offset: -1px;
    }
    .login__error {
      margin: 0;
      padding: 10px 12px;
      border-radius: var(--radius-sm);
      background: color-mix(in srgb, var(--danger) 12%, transparent);
      color: var(--danger);
      font-size: 0.875rem;
    }
    .login__submit {
      height: 48px;
      margin-top: 8px;
      border: 0;
      border-radius: var(--radius-sm);
      background: var(--accent);
      color: var(--accent-contrast);
      font-size: 1rem;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
    }
    .login__submit:disabled {
      opacity: 0.55;
    }
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly usuario = signal('');
  protected readonly clave = signal('');
  protected readonly error = signal('');
  protected readonly busy = signal(false);

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.busy()) return;

    this.error.set('');
    this.busy.set(true);

    try {
      const outcome = await this.auth.login(this.usuario().trim(), this.clave());

      if (outcome.kind === 'session') {
        await this.router.navigateByUrl('/inicio', { replaceUrl: true });
        return;
      }

      if (outcome.kind === 'twoFactor') {
        // Honest failure: the API can demand 2FA, the app cannot satisfy it yet.
        this.error.set('Esta cuenta requiere verificación en dos pasos, todavía no disponible.');
        return;
      }

      this.error.set(outcome.message);
    } finally {
      this.busy.set(false);
    }
  }
}
