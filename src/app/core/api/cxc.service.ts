import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { API_ROUTES, apiUrl } from './api-routes';
import { CxcAccount, parseCxcList } from './cxc';

@Injectable({ providedIn: 'root' })
export class CxcService {
  private readonly http = inject(HttpClient);

  /** Only the accounts that still owe money. */
  async listPending(): Promise<CxcAccount[]> {
    const body = await firstValueFrom(
      this.http.get<unknown>(apiUrl(API_ROUTES.cxcPendientes)),
    );
    return parseCxcList(body);
  }

  async registerPayment(
    cuentaId: number,
    montoPagado: number,
    referencia: string,
  ): Promise<void> {
    await firstValueFrom(
      this.http.post(apiUrl(API_ROUTES.cxcAbonar), {
        cuentaId,
        montoPagado,
        referencia,
      }),
    );
  }
}
