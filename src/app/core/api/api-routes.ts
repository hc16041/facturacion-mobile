/**
 * Single source of truth for API paths.
 *
 * The backend does NOT share one prefix: Login and ListadoDTE are declared as
 * api/[controller], while Dashboard and CuentasPorCobrar declare their route
 * without api/. Each entry mirrors the controller attribute so no screen needs
 * to build a URL.
 */
export interface ApiRoute {
  readonly method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  readonly path: string | ((id: number) => string);
}

export const API_ROUTES = {
  login: { method: 'POST', path: '/api/Login/Login' },

  dteList: { method: 'POST', path: '/api/ListadoDTE/ObtenerListadoDTE' },

  dashboard: { method: 'GET', path: '/Dashboard/resumen' },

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
