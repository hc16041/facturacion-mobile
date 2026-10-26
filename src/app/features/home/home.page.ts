import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';

import { DashboardService } from '../../core/api/dashboard.service';
import { DashboardSummary } from '../../core/api/dashboard';
import { formatMoney, monthLabel } from '../../core/format/money';

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="period">
      <button type="button" class="period__step" (click)="shiftMonth(-1)" aria-label="Mes anterior">
        ‹
      </button>
      <span class="period__label">{{ label(mes(), anio()) }}</span>
      <button type="button" class="period__step" (click)="shiftMonth(1)" aria-label="Mes siguiente">
        ›
      </button>
    </div>

    @if (loading()) {
      <p class="muted">Cargando…</p>
    } @else if (error()) {
      <section class="card">
        <p class="danger" role="alert">{{ error() }}</p>
        <button type="button" class="retry" (click)="load()">Reintentar</button>
      </section>
    } @else if (!data()) {
      <div class="empty">Sin datos para {{ label(mes(), anio()) }}.</div>
    } @else {
      <section class="kpis">
        <div class="kpi">
          <span class="kpi__label">Ventas</span>
          <strong class="kpi__value amount">{{ money(data()!.ventasPeriodo) }}</strong>
        </div>
        <div class="kpi">
          <span class="kpi__label">Documentos</span>
          <strong class="kpi__value amount">{{ data()!.documentosPeriodo }}</strong>
        </div>
        <div class="kpi">
          <span class="kpi__label">CxC pendiente</span>
          <strong class="kpi__value amount">{{ money(data()!.cxcPendiente) }}</strong>
        </div>
        <div class="kpi">
          <span class="kpi__label">CxC vencida</span>
          <strong class="kpi__value amount danger">{{ money(data()!.cxcVencida) }}</strong>
        </div>
      </section>

      @if (data()!.cxcVencimiento.length > 0) {
        <section class="card">
          <h2 class="section-title">Antigüedad de cartera</h2>
          @for (bucket of data()!.cxcVencimiento; track bucket.bucket) {
            <div class="row">
              <span class="muted">{{ bucket.bucket }}</span>
              <span class="amount">{{ money(bucket.monto) }}</span>
            </div>
          }
        </section>
      }

      @if (data()!.topReceptores.length > 0) {
        <section class="card">
          <h2 class="section-title">Principales receptores</h2>
          @for (receptor of data()!.topReceptores; track receptor.nombre) {
            <div class="row">
              <span class="muted">{{ receptor.nombre }}</span>
              <span class="amount">{{ money(receptor.total) }}</span>
            </div>
          }
        </section>
      }
    }
  `,
  styles: `
    .period {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 16px;
    }
    .period__label {
      font-size: 0.9375rem;
      font-weight: 600;
      text-transform: capitalize;
    }
    .period__step {
      width: 44px;
      height: 44px;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--surface);
      color: var(--text);
      font-size: 1.25rem;
      line-height: 1;
      cursor: pointer;
    }
    .period__step:active {
      background: var(--surface-2);
    }
    .kpis {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 16px;
    }
    .kpi {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 14px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
    }
    .kpi__label {
      font-size: 0.75rem;
      color: var(--text-muted);
    }
    .kpi__value {
      font-size: 1.125rem;
      letter-spacing: -0.01em;
    }
    .row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
      padding: 8px 0;
      border-top: 1px solid var(--border);
      font-size: 0.875rem;
    }
    .row:first-of-type {
      border-top: 0;
    }
    .retry {
      height: 44px;
      margin-top: 12px;
      padding: 0 20px;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--surface-2);
      color: var(--text);
      font-family: inherit;
      font-weight: 600;
      cursor: pointer;
    }
  `,
})
export class HomePage {
  private readonly dashboard = inject(DashboardService);
  private readonly today = new Date();

  protected readonly mes = signal(this.today.getMonth() + 1);
  protected readonly anio = signal(this.today.getFullYear());
  protected readonly data = signal<DashboardSummary | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  protected readonly money = formatMoney;
  protected readonly label = monthLabel;

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');

    try {
      this.data.set(await this.dashboard.load(this.mes(), this.anio()));
    } catch {
      this.error.set('No se pudo cargar el resumen.');
      this.data.set(null);
    } finally {
      this.loading.set(false);
    }
  }

  protected shiftMonth(delta: number): void {
    const month = this.mes() + delta;
    let year = this.anio();

    if (month < 1) {
      this.mes.set(12);
      year -= 1;
    } else if (month > 12) {
      this.mes.set(1);
      year += 1;
    } else {
      this.mes.set(month);
    }

    this.anio.set(year);
    void this.load();
  }
}
