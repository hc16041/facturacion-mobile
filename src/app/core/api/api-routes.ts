/**
 * Single source of truth for API paths.
 *
 * The backend does NOT share one prefix: Login and ListadoDTE are declared as
 * api/[controller], while Dashboard and CuentasPorCobrar declare their route
 * without api/. Each entry mirrors the controller attribute so no screen needs
 * to build a URL.
 */
import { environment } from '../../../environments/environment';
import { API_BASE } from './api-base';

export interface ApiRoute {
  readonly method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  readonly path: string | ((id: number) => string);
}

export const API_ROUTES = {
  login: { method: 'POST', path: '/api/Login/Login' },

  dteList: { method: 'POST', path: '/api/ListadoDTE/ObtenerListadoDTE' },
  dteSave: { method: 'POST', path: '/api/RecepcionDTE/GuardarDTE' },
  dtePdf: { method: 'POST', path: '/api/ImpresionDTE/ImpresionDTE' },
  productList: { method: 'GET', path: '/Producto/Listar' },
  receiverList: { method: 'GET', path: '/api/Receptor' },
  establishmentList: { method: 'GET', path: '/Establecimiento/Listar' },
  pointOfSaleList: { method: 'GET', path: '/PuntoVenta/Listar' },
  operationConditionList: { method: 'POST', path: '/CondicionOperacion/ListadoCondicionOperacion' },

  dashboard: { method: 'GET', path: '/Dashboard/resumen' },

  cxcGenerar: { method: 'POST', path: '/CuentasPorCobrar/generar' },
  cxcEmpresa: { method: 'GET', path: '/CuentasPorCobrar/empresa' },
  cxcPendientes: { method: 'GET', path: '/CuentasPorCobrar/empresa/pendientes' },
  cxcBuscar: { method: 'GET', path: '/CuentasPorCobrar/empresa/buscar' },
  cxcDetalle: { method: 'GET', path: (cuentaId: number) => `/CuentasPorCobrar/${cuentaId}` },
  cxcAbonos: { method: 'GET', path: (cuentaId: number) => `/CuentasPorCobrar/${cuentaId}/abonos` },
  cxcAbonar: { method: 'POST', path: '/CuentasPorCobrar/abonar' },
} as const satisfies Record<string, ApiRoute>;

export function resolvePath(route: ApiRoute, id?: number): string {
  return typeof route.path === 'function' ? route.path(id ?? 0) : route.path;
}

/**
 * Absolute url for a route.
 *
 * A bare path is resolved by the WebView against its own origin
 * (https://localhost), never against the API. Every request must go through
 * this function so the base is joined exactly once.
 */
export function apiUrl(route: ApiRoute, id?: number): string {
  return new URL(resolvePath(route, id), API_BASE).toString();
}
