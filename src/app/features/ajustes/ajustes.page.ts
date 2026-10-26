import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-ajustes-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card">
      <h2 class="section-title">Sesión</h2>
      <p>{{ auth.usuario() ?? 'Sin sesión' }}</p>
      <button class="logout" type="button" (click)="logout()">Cerrar sesión</button>
    </section>

    <section class="card">
      <h2 class="section-title">Servidor</h2>
      <p class="muted amount">{{ auth.apiUrl() }}</p>
    </section>
  `,
  styles: `
    .logout {
      width: 100%;
      height: 44px;
      margin-top: 8px;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--surface-2);
      color: var(--danger);
      font-size: 0.9375rem;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
    }
  `,
})
export class AjustesPage {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected async logout(): Promise<void> {
    await this.auth.logout();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
