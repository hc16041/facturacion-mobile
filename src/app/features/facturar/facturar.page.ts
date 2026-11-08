import { HttpErrorResponse } from '@angular/common/http';
import { Component, ChangeDetectionStrategy, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { shareDteReceipt } from '../../core/api/dte-receipt';
import {
  DteSaveResult,
  InvoiceEstablishment,
  InvoicePointOfSale,
  InvoiceReceiver,
  InvoiceService,
  OperationCondition,
} from '../../core/api/invoice.service';
import { buildConsumerFinalDte, InvoiceLineInput, InvoiceProduct } from '../../core/api/invoice-dte';
import { formatMoney } from '../../core/format/money';

interface LocationOption {
  key: string;
  establishmentId: number;
  pointOfSaleId: number;
  label: string;
}

@Component({
  selector: 'app-facturar-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink],
  template: `
    @if (loading()) {
      <section class="card state" aria-live="polite">Cargando datos de facturación…</section>
    } @else if (loadError()) {
      <section class="card state">
        <p class="error" role="alert">{{ loadError() }}</p>
        <button type="button" class="button button--quiet" (click)="loadCatalogs()">Reintentar carga</button>
      </section>
    } @else {
      <section class="card form-card">
        <p class="eyebrow">DTE · tipo 01</p>
        <h2>Datos de la factura</h2>

        <label for="receiver">Receptor</label>
        <select id="receiver" [ngModel]="receiverId()" (ngModelChange)="receiverId.set(+$event)">
          <option [ngValue]="0">Seleccioná el receptor</option>
          @for (receiver of receivers(); track receiver.idReceptor) {
            <option [ngValue]="receiver.idReceptor">{{ receiver.nombre }} · {{ receiver.numDocumento || 'Sin documento' }}</option>
          }
        </select>

        <label for="location">Establecimiento y punto de venta</label>
        <select id="location" [ngModel]="locationKey()" (ngModelChange)="locationKey.set($event)">
          <option value="">Seleccioná la ubicación</option>
          @for (location of locations(); track location.key) {
            <option [value]="location.key">{{ location.label }}</option>
          }
        </select>

        <label for="condition">Condición de operación</label>
        <select id="condition" [ngModel]="operationCondition()" (ngModelChange)="operationCondition.set(+$event)">
          <option [ngValue]="0">Seleccioná la condición</option>
          @for (condition of conditions(); track condition.codigo) {
            <option [ngValue]="condition.codigo">{{ condition.valores }}</option>
          }
        </select>
      </section>

      <section class="card form-card">
        <p class="eyebrow">Detalle</p>
        <h2>Productos o servicios</h2>
        <label for="product">Producto</label>
        <select id="product" [ngModel]="productId()" (ngModelChange)="productId.set(+$event)">
          <option [ngValue]="0">Seleccioná un producto</option>
          @for (product of products(); track product.id) {
            <option [ngValue]="product.id">{{ product.descripcion }} · {{ money(product.ventaGravada + product.ventaExenta + product.ventaNoSuj) }}</option>
          }
        </select>

        <div class="quantity-row">
          <div class="quantity-field">
            <label for="quantity">Cantidad</label>
            <input id="quantity" type="number" min="0.001" step="any" inputmode="decimal"
              [ngModel]="quantity()" (ngModelChange)="quantity.set(+$event)">
          </div>
          <button type="button" class="button button--quiet add-button" (click)="addLine()">Agregar</button>
        </div>

        @if (lines().length) {
          <div class="line-list">
            @for (line of lines(); track line.product.id) {
              <div class="line">
                <div>
                  <strong>{{ line.product.descripcion }}</strong>
                  <span class="muted">{{ line.quantity }} × {{ money(unitTotal(line.product)) }}</span>
                </div>
                <div class="line__end">
                  <strong>{{ money(lineTotal(line)) }}</strong>
                  <button type="button" class="remove" [attr.aria-label]="'Quitar ' + line.product.descripcion"
                    (click)="removeLine(line.product.id)">Quitar</button>
                </div>
              </div>
            }
          </div>
          <div class="total"><span>Total</span><strong>{{ money(total()) }}</strong></div>
        } @else {
          <p class="muted empty-lines">Agregá al menos un producto para continuar.</p>
        }
      </section>

      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      @if (saved(); as result) {
        <section class="card result" aria-live="polite">
          <p class="success">Factura registrada · #{{ result.codigo }}</p>
          <p class="muted">Estado: {{ result.estado || 'Registrada' }}</p>
          <button type="button" class="button" [disabled]="sharing()" (click)="sharePdf()">
            {{ sharing() ? 'Preparando PDF…' : 'Compartir PDF' }}
          </button>
          <a class="list-link" routerLink="/dte">Ver documentos</a>
        </section>
      } @else {
        @if (uncertain()) {
          <section class="card result" role="alert">
            <p class="error">No se pudo confirmar el resultado. Revisá los documentos antes de intentar emitir otra vez.</p>
            <a class="button" routerLink="/dte">Revisar documentos</a>
            <button type="button" class="button button--quiet" (click)="clearUncertainAfterCheck()">
              Ya revisé los DTE y la factura no aparece
            </button>
          </section>
        } @else {
          <button type="button" class="button submit" [disabled]="submitting() || !canSubmit()" (click)="submit()">
            {{ submitting() ? 'Enviando a Hacienda…' : 'Emitir factura' }}
          </button>
        }
      }
    }
  `,
  styles: `
    .form-card { padding: 18px; margin-bottom: 14px; }
    .eyebrow { margin: 0 0 4px; color: var(--accent); font-size: .7rem; font-weight: 750; letter-spacing: .09em; text-transform: uppercase; }
    h2 { margin: 0 0 16px; font-size: 1.08rem; }
    label { display: block; margin: 14px 0 6px; color: var(--text-muted); font-size: .8rem; font-weight: 650; }
    select, input { width: 100%; min-height: 46px; padding: 0 12px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--surface); color: var(--text); font: inherit; }
    .quantity-row { display: flex; align-items: end; gap: 10px; }
    .quantity-field { flex: 1; }
    .button { display: flex; align-items: center; justify-content: center; width: 100%; min-height: 46px; padding: 0 16px; border: 0; border-radius: var(--radius-sm); background: var(--accent); color: var(--accent-contrast); font: inherit; font-weight: 700; text-decoration: none; }
    .button:disabled { opacity: .55; }
    .button--quiet { width: auto; border: 1px solid var(--border); background: var(--surface-2); color: var(--text); }
    .add-button { min-width: 112px; }
    .line-list { margin-top: 16px; border-top: 1px solid var(--border); }
    .line { display: flex; justify-content: space-between; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--border); }
    .line > div:first-child { display: grid; gap: 3px; }
    .line__end { display: grid; justify-items: end; align-content: start; gap: 4px; white-space: nowrap; }
    .muted { color: var(--text-muted); font-size: .8rem; }
    .remove { border: 0; background: none; color: var(--danger); font: inherit; font-size: .75rem; }
    .total { display: flex; justify-content: space-between; padding-top: 14px; font-size: 1.05rem; }
    .empty-lines { margin: 16px 0 0; }
    .submit { margin: 8px 0 20px; }
    .state, .result { padding: 18px; margin-bottom: 14px; }
    .state { text-align: center; }
    .error { color: var(--danger); }
    .success { margin: 0; color: var(--success); font-weight: 700; }
    .result .button { margin-top: 12px; }
    .list-link { display: block; padding: 14px 0 0; color: var(--accent); text-align: center; font-weight: 650; }
  `,
})
export class FacturarPage {
  private readonly invoice = inject(InvoiceService);
  private readonly auth = inject(AuthService);

  protected readonly loading = signal(true);
  protected readonly loadError = signal('');
  protected readonly products = signal<InvoiceProduct[]>([]);
  protected readonly receivers = signal<InvoiceReceiver[]>([]);
  protected readonly establishments = signal<InvoiceEstablishment[]>([]);
  protected readonly pointsOfSale = signal<InvoicePointOfSale[]>([]);
  protected readonly conditions = signal<OperationCondition[]>([]);
  protected readonly lines = signal<InvoiceLineInput[]>([]);
  protected readonly receiverId = signal(0);
  protected readonly locationKey = signal('');
  protected readonly operationCondition = signal(0);
  protected readonly productId = signal(0);
  protected readonly quantity = signal(1);
  protected readonly submitting = signal(false);
  protected readonly sharing = signal(false);
  protected readonly error = signal('');
  protected readonly uncertain = signal(false);
  protected readonly saved = signal<DteSaveResult | null>(null);

  protected readonly locations = computed<LocationOption[]>(() => {
    const points = this.pointsOfSale().filter((point) => point.estado);
    return this.establishments()
      .filter((establishment) => establishment.estado)
      .flatMap((establishment) => points
        .filter((point) => point.idEstablecimiento === establishment.idEstablecimiento)
        .map((point) => ({
          key: `${establishment.idEstablecimiento}:${point.idPuntoVenta}`,
          establishmentId: establishment.idEstablecimiento,
          pointOfSaleId: point.idPuntoVenta,
          label: `${establishment.nomEstablecimiento} · ${point.nomPuntoVenta}`,
        })));
  });

  protected readonly total = computed(() => this.lines().reduce((sum, line) => sum + this.lineTotal(line), 0));
  protected readonly canSubmit = computed(() =>
    this.receiverId() > 0 && !!this.selectedLocation() && this.operationCondition() > 0 && this.lines().length > 0,
  );
  protected readonly money = formatMoney;

  constructor() {
    void this.loadCatalogs();
  }

  protected async loadCatalogs(): Promise<void> {
    this.loading.set(true);
    this.loadError.set('');
    try {
      this.uncertain.set(await this.invoice.hasPendingAttempt());
      const [products, receivers, establishments, pointsOfSale, conditions] = await Promise.all([
        this.invoice.listProducts(),
        this.invoice.listReceivers(),
        this.invoice.listEstablishments(),
        this.invoice.listPointsOfSale(),
        this.invoice.listOperationConditions(),
      ]);
      this.products.set(products.filter((product) => product.estado));
      this.receivers.set(receivers.filter((receiver) => receiver.activo));
      this.establishments.set(establishments);
      this.pointsOfSale.set(pointsOfSale);
      this.conditions.set(conditions);
    } catch (error: unknown) {
      this.loadError.set(this.apiMessage(error, 'No se pudieron cargar los datos de facturación.'));
    } finally {
      this.loading.set(false);
    }
  }

  protected addLine(): void {
    this.error.set('');
    const product = this.products().find((item) => item.id === this.productId());
    if (!product) {
      this.error.set('Seleccioná un producto del catálogo.');
      return;
    }
    if (product.montoDescu !== 0) {
      this.error.set('Los productos con descuento se facturan desde la versión web.');
      return;
    }
    if (!Number.isFinite(this.quantity()) || this.quantity() <= 0) {
      this.error.set('La cantidad debe ser mayor que cero.');
      return;
    }
    this.lines.update((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      if (!existing) return [...current, { product, quantity: this.quantity() }];
      return current.map((line) => line.product.id === product.id
        ? { ...line, quantity: line.quantity + this.quantity() }
        : line);
    });
  }

  protected removeLine(productId: number): void {
    this.lines.update((current) => current.filter((line) => line.product.id !== productId));
  }

  protected unitTotal(product: InvoiceProduct): number {
    return product.ventaNoSuj + product.ventaExenta + product.ventaGravada;
  }

  protected lineTotal(line: InvoiceLineInput): number {
    return this.unitTotal(line.product) * line.quantity;
  }

  protected async submit(): Promise<void> {
    if (this.submitting() || this.saved() || this.uncertain() || !this.canSubmit()) return;
    const location = this.selectedLocation();
    if (!location) return;

    this.submitting.set(true);
    this.error.set('');
    try {
      await this.invoice.markAttemptPending();
      const result = await this.invoice.save(buildConsumerFinalDte({
        receiverId: this.receiverId(),
        establishmentId: location.establishmentId,
        pointOfSaleId: location.pointOfSaleId,
        operationCondition: this.operationCondition(),
        issueDate: this.localDate(),
        lines: this.lines(),
      }));
      if (!result || !Number.isInteger(result.codigo)) {
        this.uncertain.set(true);
        this.error.set('La API respondió sin un correlativo válido. Revisá los documentos antes de volver a emitir.');
        return;
      }
      if (result.codigo <= 0) {
        await this.invoice.clearPendingAttempt();
        this.error.set(result.mensaje || 'La API no confirmó el registro de la factura.');
        return;
      }
      await this.invoice.clearPendingAttempt();
      this.saved.set(result);
    } catch (error: unknown) {
      this.error.set(this.apiMessage(error, 'No se pudo confirmar la emisión.'));
      if (!(error instanceof HttpErrorResponse) || ![400, 401, 403, 422].includes(error.status)) {
        this.uncertain.set(true);
      } else {
        await this.invoice.clearPendingAttempt();
      }
    } finally {
      this.submitting.set(false);
    }
  }

  protected async sharePdf(): Promise<void> {
    const result = this.saved();
    if (!result || this.sharing()) return;
    this.sharing.set(true);
    this.error.set('');
    try {
      await shareDteReceipt(result.codigo, '', this.auth.token());
    } catch (error: unknown) {
      this.error.set(this.apiMessage(error, 'No se pudo generar el PDF.'));
    } finally {
      this.sharing.set(false);
    }
  }

  protected async clearUncertainAfterCheck(): Promise<void> {
    if (!this.uncertain()) return;
    try {
      await this.invoice.clearPendingAttempt();
      this.uncertain.set(false);
      this.error.set('');
    } catch {
      this.error.set('No se pudo quitar el bloqueo. Revisá nuevamente la conexión del dispositivo.');
    }
  }

  private selectedLocation(): LocationOption | null {
    return this.locations().find((location) => location.key === this.locationKey()) ?? null;
  }

  private localDate(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  private apiMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const message = error.error?.mensaje ?? error.error?.message;
      if (typeof message === 'string' && message.trim()) return message;
    }
    return fallback;
  }
}
