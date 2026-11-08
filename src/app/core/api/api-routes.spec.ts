import { describe, it, expect } from 'vitest';
import { API_ROUTES, apiUrl } from './api-routes';
import { environment } from '../../../environments/environment';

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

  it('exposes the existing DTE save and required invoice catalog endpoints', () => {
    expect(API_ROUTES.dteSave).toEqual({ method: 'POST', path: '/api/RecepcionDTE/GuardarDTE' });
    expect(API_ROUTES.productList.path).toBe('/Producto/Listar');
    expect(API_ROUTES.receiverList.path).toBe('/api/Receptor');
    expect(API_ROUTES.establishmentList.path).toBe('/Establecimiento/Listar');
    expect(API_ROUTES.pointOfSaleList.path).toBe('/PuntoVenta/Listar');
    expect(API_ROUTES.operationConditionList).toEqual({
      method: 'POST',
      path: '/CondicionOperacion/ListadoCondicionOperacion',
    });
  });

  it('builds the parameterised routes', () => {
    expect(API_ROUTES.cxcDetalle.path(42)).toBe('/CuentasPorCobrar/42');
    expect(API_ROUTES.cxcAbonos.path(42)).toBe('/CuentasPorCobrar/42/abonos');
  });

  it('includes the account creation route', () => {
    expect(API_ROUTES.cxcGenerar.path).toBe('/CuentasPorCobrar/generar');
  });

  // A bare path would be resolved by the WebView against its own origin.
  it('joins every route against the configured api base', () => {
    expect(apiUrl(API_ROUTES.login)).toBe(`${environment.apiUrl}/api/Login/Login`);
    expect(apiUrl(API_ROUTES.dashboard)).toBe(`${environment.apiUrl}/Dashboard/resumen`);
    expect(apiUrl(API_ROUTES.cxcAbonos, 42)).toBe(
      `${environment.apiUrl}/CuentasPorCobrar/42/abonos`,
    );
  });

  it('never produces a path that would be double-joined with the base url', () => {
    for (const route of Object.values(API_ROUTES)) {
      const path = typeof route.path === 'function' ? route.path(1) : route.path;
      expect(path.startsWith('/')).toBe(true);
      expect(path.startsWith('//')).toBe(false);
    }
  });
});
