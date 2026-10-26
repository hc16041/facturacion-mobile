import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-dte-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card">
      <h2 class="section-title">Documentos emitidos</h2>
      <p class="muted">Pendiente de conectar con <code>POST /api/ListadoDTE/ObtenerListadoDTE</code>.</p>
    </section>
  `,
})
export class DtePage {}
