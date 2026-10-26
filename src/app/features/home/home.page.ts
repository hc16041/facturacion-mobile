import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card">
      <h2 class="section-title">Resumen</h2>
      <p class="muted">Pendiente de conectar con <code>GET /Dashboard/resumen</code>.</p>
    </section>
  `,
})
export class HomePage {}
