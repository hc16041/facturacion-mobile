import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AuthService } from '../../core/auth/auth.service';
import { InvoiceService } from '../../core/api/invoice.service';
import { FacturarPage } from './facturar.page';

describe('FacturarPage', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('keeps the duplicate-emission lock after the billing route is recreated', async () => {
    const invoice = {
      hasPendingAttempt: vi.fn(async () => true),
      listProducts: vi.fn(async () => []),
      listReceivers: vi.fn(async () => []),
      listEstablishments: vi.fn(async () => []),
      listPointsOfSale: vi.fn(async () => []),
      listOperationConditions: vi.fn(async () => []),
    };

    await TestBed.configureTestingModule({
      imports: [FacturarPage],
      providers: [
        provideRouter([]),
        { provide: InvoiceService, useValue: invoice },
        { provide: AuthService, useValue: { token: () => null } },
      ],
    }).compileComponents();

    const first = TestBed.createComponent(FacturarPage);
    await (first.componentInstance as any).loadCatalogs();
    first.detectChanges();
    expect(first.nativeElement.textContent).toContain('Revisá los documentos antes de intentar emitir otra vez.');
    first.destroy();

    const reopened = TestBed.createComponent(FacturarPage);
    await (reopened.componentInstance as any).loadCatalogs();
    reopened.detectChanges();
    expect(reopened.nativeElement.textContent).toContain('Revisá los documentos antes de intentar emitir otra vez.');
    expect(invoice.hasPendingAttempt).toHaveBeenCalled();
  });

  it('keeps the pending marker for missing or nonnumeric save correlators', async () => {
    const product = {
      id: 1,
      codigo: 'P-1',
      uniMedida: 99,
      descripcion: 'Servicio',
      precioUni: 1,
      montoDescu: 0,
      ventaNoSuj: 0,
      ventaExenta: 0,
      ventaGravada: 1,
      psv: 0,
      noGravado: 0,
      tipoItem: 2,
      estado: true,
    };
    const invoice = {
      hasPendingAttempt: vi.fn(async () => false),
      markAttemptPending: vi.fn(async () => undefined),
      clearPendingAttempt: vi.fn(async () => undefined),
      listProducts: vi.fn(async () => [product]),
      listReceivers: vi.fn(async () => [{ idReceptor: 1, nombre: 'Consumidor final', numDocumento: '', nrc: '', activo: true }]),
      listEstablishments: vi.fn(async () => [{ idEstablecimiento: 3, nomEstablecimiento: 'Central', estado: true }]),
      listPointsOfSale: vi.fn(async () => [{ idPuntoVenta: 8, nomPuntoVenta: 'Caja 1', idEstablecimiento: 3, estado: true }]),
      listOperationConditions: vi.fn(async () => [{ codigo: 1, valores: 'Contado' }]),
      save: vi.fn(async () => null),
    };

    await TestBed.configureTestingModule({
      imports: [FacturarPage],
      providers: [
        provideRouter([]),
        { provide: InvoiceService, useValue: invoice },
        { provide: AuthService, useValue: { token: () => null } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(FacturarPage);
    const page = fixture.componentInstance as any;
    await page.loadCatalogs();
    page.receiverId.set(1);
    page.locationKey.set('3:8');
    page.operationCondition.set(1);
    page.lines.set([{ product, quantity: 1 }]);

    await page.submit();

    expect(page.uncertain()).toBe(true);
    expect(invoice.clearPendingAttempt).not.toHaveBeenCalled();

    await page.clearUncertainAfterCheck();
    (invoice.save as any).mockResolvedValueOnce({ codigo: '12', mensaje: 'Malformed success' });
    await page.submit();

    expect(page.uncertain()).toBe(true);
    expect(page.saved()).toBeNull();
    expect(invoice.clearPendingAttempt).toHaveBeenCalledTimes(1);
  });
});
