import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-ajustes-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card">
      <h2 class="section-title">Sesión</h2>
      @if (session.usuario()) {
        <p>{{ session.usuario() }}</p>
      } @else {
        <p class="muted">Sin sesión iniciada.</p>
      }
    </section>

    <section class="card">
      <h2 class="section-title">Servidor</h2>
      <p class="muted amount">{{ apiUrl }}</p>
    </section>
  `,
})
export class AjustesPage {
  protected readonly apiUrl = environment.apiUrl;

  // Placeholder until T3 wires the real session store.
  protected readonly session = { usuario: () => undefined as string | undefined };
}
