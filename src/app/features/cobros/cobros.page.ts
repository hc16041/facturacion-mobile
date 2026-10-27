import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';

import { CxcService } from '../../core/api/cxc.service';
import { CxcAccount } from '../../core/api/cxc';
import { formatMoney } from '../../core/format/money';

@Component({
  selector: 'app-cobros-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading()) {
      <p class="muted">Cargando cuentas…</p>
    } @else if (error()) {
      <section class="card">
        <p class="danger" role="alert">{{ error() }}</p>
        <button type="button" class="btn" (click)="load()">Reintentar</button>
      </section>
    } @else if (accounts().length === 0) {
      <div class="empty">No hay cuentas pendientes de cobro.</div>
    } @else {
      <section class="kpis">
        <div class="kpi">
          <span class="kpi__label">Por cobrar</span>
          <strong class="kpi__value amount">{{ money(totalPending()) }}</strong>
        </div>
        <div class="kpi">
          <span class="kpi__label">Cuentas</span>
          <strong class="kpi__value amount">{{ accounts().length }}</strong>
        </div>
      </section>

      <section class="card list">
        @for (account of accounts(); track account.idCuenta) {
          <div class="row">
            <button type="button" class="row__toggle" (click)="toggle(account.idCuenta)">
              <span class="row__head">
                <span class="row__title">{{ account.nombreReceptor || 'Sin receptor' }}</span>
                <span class="row__amount amount">{{ money(account.saldoPendiente) }}</span>
              </span>
              <span class="row__meta">
                <span>{{ account.tipoLabel }} #{{ account.correlativoDte }}</span>
                @if (account.diasVencidos > 0) {
                  <span class="badge badge--bad">Vencida {{ account.diasVencidos }}d</span>
                } @else {
                  <span class="badge badge--muted">{{ account.estado }}</span>
                }
              </span>
            </button>

            @if (expanded() === account.idCuenta) {
              <div class="detail">
                <div class="detail-line">
                  <span class="muted">Deuda total</span>
                  <span class="amount">{{ money(account.totalDeuda) }}</span>
                </div>
                <div class="detail-line">
                  <span class="muted">Cuota mensual</span>
                  <span class="amount">{{ money(account.cuotaMensualEsperada) }} × {{ account.cantidadMeses }}</span>
                </div>
                <div class="detail-line">
                  <span class="muted">Abonos registrados</span>
                  <span class="amount">{{ account.cantidadAbonos }}</span>
                </div>

                @if (paidFor() === account.idCuenta) {
                  <p class="ok" role="status">Abono registrado.</p>
                } @else {
                  <div class="pay">
                    <input
                      type="text"
                      inputmode="decimal"
                      placeholder="Monto"
                      [value]="amount()"
                      (input)="amount.set($any($event.target).value)"
                    />
                    <input
                      type="text"
                      placeholder="Referencia"
                      [value]="reference()"
                      (input)="reference.set($any($event.target).value)"
                    />
                    <button type="button" class="btn btn--primary" [disabled]="busy()" (click)="pay(account)">
                      {{ busy() ? 'Registrando…' : 'Registrar abono' }}
                    </button>
                  </div>
                }

                @if (payError()) {
                  <p class="danger" role="alert">{{ payError() }}</p>
                }
              </div>
            }
          </div>
        }
      </section>
    }
  `,
  styles: `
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
    .list {
      padding: 0;
      overflow: hidden;
    }
    .row {
      border-top: 1px solid var(--border);
    }
    .row:first-of-type {
      border-top: 0;
    }
    .row__toggle {
      display: block;
      width: 100%;
      padding: 12px var(--pad);
      border: 0;
      background: none;
      color: inherit;
      font-family: inherit;
      text-align: left;
      cursor: pointer;
    }
    .row__toggle:active {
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
    }
    .badge--bad {
      background: color-mix(in srgb, var(--danger) 15%, transparent);
      color: var(--danger);
    }
    .badge--muted {
      background: var(--surface-2);
      color: var(--text-muted);
    }
    .detail {
      display: block;
      padding: 10px var(--pad) 14px;
      border-top: 1px dashed var(--border);
    }
    .detail-line {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 2px 0;
      font-size: 0.8125rem;
    }
    .pay {
      display: grid;
      gap: 8px;
      margin-top: 10px;
    }
    .pay input {
      height: 44px;
      padding: 0 12px;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--surface);
      color: var(--text);
      font-family: inherit;
      font-size: 16px;
    }
    .btn {
      height: 44px;
      padding: 0 16px;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--surface-2);
      color: var(--text);
      font-family: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .btn--primary {
      background: var(--accent);
      border-color: var(--accent);
      color: var(--accent-contrast);
    }
    .btn:disabled {
      opacity: 0.6;
    }
    .ok {
      display: block;
      margin-top: 10px;
      color: var(--success);
      font-size: 0.875rem;
      font-weight: 600;
    }
  `,
})
export class CobrosPage {
  private readonly cxc = inject(CxcService);

  protected readonly accounts = signal<CxcAccount[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly expanded = signal<number | null>(null);

  protected readonly amount = signal('');
  protected readonly reference = signal('');
  protected readonly busy = signal(false);
  protected readonly payError = signal('');
  protected readonly paidFor = signal<number | null>(null);

  protected readonly totalPending = computed(() =>
    this.accounts().reduce((sum, account) => sum + account.saldoPendiente, 0),
  );

  protected readonly money = formatMoney;

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');

    try {
      this.accounts.set(await this.cxc.listPending());
    } catch {
      this.error.set('No se pudieron cargar las cuentas por cobrar.');
      this.accounts.set([]);
    } finally {
      this.loading.set(false);
    }
  }

  protected toggle(idCuenta: number): void {
    const opening = this.expanded() !== idCuenta;
    this.expanded.set(opening ? idCuenta : null);
    this.amount.set('');
    this.reference.set('');
    this.payError.set('');
    this.paidFor.set(null);
  }

  protected async pay(account: CxcAccount): Promise<void> {
    if (this.busy()) return;

    const amount = Number(this.amount().replace(',', '.'));
    if (!Number.isFinite(amount) || amount <= 0) {
      this.payError.set('Ingresá un monto mayor a cero.');
      return;
    }
    if (amount > account.saldoPendiente) {
      this.payError.set('El monto supera el saldo pendiente.');
      return;
    }

    this.payError.set('');
    this.busy.set(true);

    try {
      await this.cxc.registerPayment(account.idCuenta, amount, this.reference().trim());
      this.paidFor.set(account.idCuenta);
      this.amount.set('');
      this.reference.set('');
      this.accounts.set(await this.cxc.listPending());
    } catch {
      this.payError.set('No se pudo registrar el abono.');
    } finally {
      this.busy.set(false);
    }
  }
}
