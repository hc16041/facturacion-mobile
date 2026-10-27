import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { API_ROUTES, apiUrl } from './api-routes';
import { DteRow, parseDteList } from './dte';

@Injectable({ providedIn: 'root' })
export class DteService {
  private readonly http = inject(HttpClient);

  /**
   * The company is pinned from the token on the server, so it is not sent: a
   * client cannot choose which company it reads.
   */
  async list(fechaInicio: string, fechaFin: string): Promise<DteRow[]> {
    const body = await firstValueFrom(
      this.http.post<unknown>(apiUrl(API_ROUTES.dteList), { fechaInicio, fechaFin }),
    );
    return parseDteList(body);
  }
}
