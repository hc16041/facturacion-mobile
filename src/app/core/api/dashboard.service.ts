import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { API_ROUTES, apiUrl } from './api-routes';
import { DashboardSummary, parseDashboard } from './dashboard';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);

  async load(mes: number, anio: number): Promise<DashboardSummary | null> {
    // Query params go through the URL object so nothing is hand-concatenated.
    const url = new URL(apiUrl(API_ROUTES.dashboard));
    url.searchParams.set('mes', String(mes));
    url.searchParams.set('anio', String(anio));

    const body = await firstValueFrom(this.http.get<unknown>(url.toString()));
    return parseDashboard(body);
  }
}
