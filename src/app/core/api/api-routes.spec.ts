import { describe, it, expect } from 'vitest';
import { API_ROUTES } from './api-routes';

// S4: the backend does not share one prefix. These exact paths were read from
// the controllers, so this test is the contract for the whole client.
describe('API_ROUTES', () => {
  it('keeps the api/ prefix only where the controller declares it', () => {
    expect(API_ROUTES.login.path).toBe('/api/Login/Login');
    expect(API_ROUTES.dteList.path).toBe('/api/ListadoDTE/ObtenerListadoDTE');
  });

  it('matches the controllers that declare no prefix', () => {
    expect(API_ROUTES.dashboard.path).toBe('/Dashboard/resumen');
    expect(API_ROUTES.cxcEmpresa.path).toBe('/CuentasPorCobrar/empresa');
    expect(API_ROUTES.cxcAbonar.path).toBe('/CuentasPorCobrar/abonar');
  });

  it('builds the parameterised routes', () => {
    expect(API_ROUTES.cxcDetalle.path(42)).toBe('/CuentasPorCobrar/42');
    expect(API_ROUTES.cxcAbonos.path(42)).toBe('/CuentasPorCobrar/42/abonos');
  });

  it('never produces a path that would be double-joined with the base url', () => {
    for (const route of Object.values(API_ROUTES)) {
      const path = typeof route.path === 'function' ? route.path(1) : route.path;
      expect(path.startsWith('/')).toBe(true);
      expect(path.startsWith('//')).toBe(false);
    }
  });
});
