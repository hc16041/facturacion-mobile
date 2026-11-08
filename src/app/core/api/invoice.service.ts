import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { API_ROUTES, ApiRoute, apiUrl } from './api-routes';
import { ConsumerFinalDteRequest, InvoiceProduct } from './invoice-dte';
import { InvoiceAttemptStore } from './invoice-attempt';

export interface InvoiceReceiver {
  idReceptor: number;
  nombre: string;
  numDocumento: string;
  nrc: string;
  activo: boolean;
}

export interface InvoiceEstablishment {
  idEstablecimiento: number;
  nomEstablecimiento: string;
  estado: boolean;
}

export interface InvoicePointOfSale {
  idPuntoVenta: number;
  nomPuntoVenta: string;
  idEstablecimiento: number;
  estado: boolean;
}

export interface OperationCondition {
  codigo: number;
  valores: string;
}

export interface DteSaveResult {
  codigo: number;
  mensaje: string;
  estado?: string;
}

function requireList<T>(value: unknown, name: string): T[] {
  if (!Array.isArray(value)) throw new Error(`Respuesta inválida del catálogo ${name}.`);
  return value as T[];
}

@Injectable({ providedIn: 'root' })
export class InvoiceService {
  private readonly http = inject(HttpClient);
  private readonly attempts = new InvoiceAttemptStore();

  hasPendingAttempt(): Promise<boolean> {
    return this.attempts.hasPending();
  }

  markAttemptPending(): Promise<void> {
    return this.attempts.markPending();
  }

  clearPendingAttempt(): Promise<void> {
    return this.attempts.clearPending();
  }

  listProducts(): Promise<InvoiceProduct[]> {
    return this.getList<InvoiceProduct>(API_ROUTES.productList, 'codempresa=0');
  }

  listReceivers(): Promise<InvoiceReceiver[]> {
    return this.getList<InvoiceReceiver>(API_ROUTES.receiverList, 'codempresa=0');
  }

  listEstablishments(): Promise<InvoiceEstablishment[]> {
    return this.getList<InvoiceEstablishment>(API_ROUTES.establishmentList, 'codempresa=0');
  }

  listPointsOfSale(): Promise<InvoicePointOfSale[]> {
    return this.getList<InvoicePointOfSale>(API_ROUTES.pointOfSaleList, 'codempresa=0');
  }

  async listOperationConditions(): Promise<OperationCondition[]> {
    const value = await firstValueFrom(
      this.http.post<unknown>(apiUrl(API_ROUTES.operationConditionList), {}),
    );
    return requireList<OperationCondition>(value, 'condición de operación');
  }

  save(request: ConsumerFinalDteRequest): Promise<DteSaveResult> {
    return firstValueFrom(this.http.post<DteSaveResult>(apiUrl(API_ROUTES.dteSave), request));
  }

  private async getList<T>(route: ApiRoute, companyQuery: string): Promise<T[]> {
    const value = await firstValueFrom(
      this.http.get<unknown>(`${apiUrl(route)}?${companyQuery}`),
    );
    return requireList<T>(value, route.path as string);
  }
}
