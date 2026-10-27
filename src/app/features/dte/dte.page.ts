import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';

import { DteService } from '../../core/api/dte.service';
import { DteRow } from '../../core/api/dte';
import { formatMoney } from '../../core/format/money';

type StateFilter = 'TODOS' | 'PROCESADO' | 'RECHAZADO';

@Component({
  selector: 'app-dte-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="filters">
      @for (option of filters; track option) {
        <button
          type="button"
          class="chip"
          [class.chip--active]="filter() === option"
          (click)="filter.set(option)"
        >
          {{ option === 'TODOS' ? 'Todos' : option.charAt(0) + option.slice(1).toLowerCase() }}
        </button>
      }
    </div>

    @if (loading()) {
      <p class="muted">Cargando documentos…</p>
    } @else if (error()) {
      <section class="card">
        <p class="danger" role="alert">{{ error() }}</p>
        <button type="button" class="retry" (click)="load()">Reintentar</button>
      </section>
    } @else if (visible().length === 0) {
      <div class="empty">Sin documentos para mostrar.</div>
    } @else {
      <p class="summary muted">
        {{ visible().length }} documentos ·
        <span class="amount">{{ money(total()) }}</span>
      </p>

      <section class="card list">
        @for (row of visible(); track row.correlativo) {
          <button type="button" class="row" (click)="toggle(row.correlativo)">
            <span class="row__head">
              <span class="row__title">{{ row.tipoLabel }} #{{ row.correlativo }}</span>
              <span class="row__amount amount">{{ money(row.totalPagar) }}</span>
            </span>
            <span class="row__meta">
              <span>{{ shortDate(row.fecEmi) }}</span>
              <span class="badge" [class]="badgeClass(row.estado)">{{ row.estado }}</span>
            </span>

            @if (expanded() === row.correlativo) {
              <span class="row__detail">
                <span class="detail-line">
                  <span class="muted">Control</span><span>{{ row.numeroControl }}</span>
                </span>
                <span class="detail-line">
                  <span class="muted">Generación</span><span class="mono">{{ row.codigoGeneracion }}</span>
                </span>
                <span class="detail-line">
                  <span class="muted">Sello</span>
                  <span class="mono">{{ row.selloRecepcion || 'Sin sello' }}</span>
                </span>
                <span class="detail-line">
                  <span class="muted">Operación</span>
                  <span class="amount">{{ money(row.montoTotalOperacion) }}</span>
                </span>
                <span class="detail-line">
                  <span class="muted">Enviado</span>
                  <span>{{ row.fechaEnvioCorreo ? 'Sí' : 'No' }}</span>
                </span>
              </span>
            }
          </button>
        }
      </section>
    }
  `,
  styles: `
    .filters {
      display: flex;
      gap: 8px;
      margin-bottom: 16px;
    }
    .chip {
      height: 36px;
      padding: 0 14px;
      border: 1px solid var(--border);
      border-radius: 999px;
      background: var(--surface);
      color: var(--text-muted);
      font-family: inherit;
      font-size: 0.8125rem;
      font-weight: 550;
      cursor: pointer;
    }
    .chip--active {
      background: var(--accent);
      border-color: var(--accent);
      color: var(--accent-contrast);
    }
    .summary {
      margin: 0 0 10px;
      font-size: 0.8125rem;
    }
    .list {
      padding: 0;
      overflow: hidden;
    }
    .row {
      display: block;
      width: 100%;
      padding: 12px var(--pad);
      border: 0;
      border-top: 1px solid var(--border);
      background: none;
      color: inherit;
      font-family: inherit;
      text-align: left;
      cursor: pointer;
    }
    .row:first-of-type {
      border-top: 0;
    }
    .row:active {
      background: var(--surface-2);
    }
    .row__head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
    }
    .row__title {
      font-size: 0.9375rem;
      font-weight: 600;
    }
    .row__amount {
      font-size: 0.9375rem;
      font-weight: 600;
    }
    .row__meta {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 2px;
      font-size: 0.8125rem;
      color: var(--text-muted);
    }
    .badge {
      padding: 1px 8px;
      border-radius: 999px;
      font-size: 0.6875rem;
      font-weight: 650;
      letter-spacing: 0.02em;
    }
    .badge--ok {
      background: color-mix(in srgb, var(--success) 15%, transparent);
      color: var(--success);
    }
    .badge--bad {
      background: color-mix(in srgb, var(--danger) 15%, transparent);
      color: var(--danger);
    }
    .badge--muted {
      background: var(--surface-2);
      color: var(--text-muted);
    }
    .row__detail {
      display: block;
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px dashed var(--border);
    }
    .detail-line {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 2px 0;
      font-size: 0.8125rem;
    }
    .mono {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.75rem;
      word-break: break-all;
      text-align: right;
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
export class DtePage {
  private readonly dte = inject(DteService);
  private readonly year = new Date().getFullYear();

  protected readonly filters: readonly StateFilter[] = ['TODOS', 'PROCESADO', 'RECHAZADO'];
  protected readonly filter = signal<StateFilter>('TODOS');
  protected readonly rows = signal<DteRow[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly expanded = signal<number | null>(null);

  protected readonly visible = computed(() => {
    const active = this.filter();
    const all = this.rows();
    return active === 'TODOS' ? all : all.filter((row) => row.estado === active);
  });

  protected readonly total = computed(() =>
    this.visible().reduce((sum, row) => sum + row.totalPagar, 0),
  );

  protected readonly money = formatMoney;

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');

    try {
      // Whole current year: the listing has no paging and this is the range the
      // company actually works with.
      this.rows.set(await this.dte.list(`${this.year}-01-01`, `${this.year}-12-31`));
    } catch {
      this.error.set('No se pudieron cargar los documentos.');
      this.rows.set([]);
    } finally {
      this.loading.set(false);
    }
  }

  protected toggle(correlativo: number): void {
    this.expanded.set(this.expanded() === correlativo ? null : correlativo);
  }

  protected badgeClass(estado: string): string {
    if (estado === 'PROCESADO') return 'badge--ok';
    if (estado === 'RECHAZADO') return 'badge--bad';
    return 'badge--muted';
  }

  /** The API returns yyyy-MM-dd; anything else is shown verbatim. */
  protected shortDate(iso: string): string {
    return /^\d{4}-\d{2}-\d{2}$/.test(iso)
      ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`
      : iso;
  }
}
