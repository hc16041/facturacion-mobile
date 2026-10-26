import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-cobros-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card">
      <h2 class="section-title">Cuentas por cobrar</h2>
      <p class="muted">
        Pendiente de conectar con <code>GET /CuentasPorCobrar/empresa</code> y
        <code>POST /CuentasPorCobrar/abonar</code>.
      </p>
    </section>
  `,
})
export class CobrosPage {}
