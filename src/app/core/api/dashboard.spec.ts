import { describe, it, expect } from 'vitest';
import { parseDashboard } from './dashboard';

const FULL = {
  codEmpresa: 2,
  anio: 2026,
  mes: 10,
  ventasPeriodo: 250.0,
  documentosPeriodo: 2,
  cxcPendiente: 1179.87,
  cxcVencida: 250.0,
  inventarioValorizado: 0.0,
  ivaPorPagar: 11.5,
  costoPlanilla: 0.0,
  ventasPorMesJson: '[{"mes":1,"total":0},{"mes":10,"total":250}]',
  topReceptoresJson: '[{"nombre":"COPNTRIBUYENTE","total":250}]',
  cxcVencimientoJson: '[{"bucket":"Al día","monto":929.87}]',
};

describe('parseDashboard', () => {
  it('maps the summary and parses the nested json fields', () => {
    const result = parseDashboard(FULL);

    expect(result).not.toBeNull();
    expect(result!.ventasPeriodo).toBe(250);
    expect(result!.documentosPeriodo).toBe(2);
    expect(result!.cxcPendiente).toBe(1179.87);
    expect(result!.ventasPorMes).toEqual([
      { mes: 1, total: 0 },
      { mes: 10, total: 250 },
    ]);
    expect(result!.topReceptores).toEqual([{ nombre: 'COPNTRIBUYENTE', total: 250 }]);
    expect(result!.cxcVencimiento).toEqual([{ bucket: 'Al día', monto: 929.87 }]);
  });

  // The API returns { codigo, mensaje } when the company has no data.
  it('returns null for the sin-datos envelope', () => {
    expect(parseDashboard({ codigo: 0, mensaje: 'Sin datos.' })).toBeNull();
  });

  it('treats a null nested field as an empty list', () => {
    const result = parseDashboard({ ...FULL, topReceptoresJson: null });
    expect(result!.topReceptores).toEqual([]);
  });

  it('does not throw on malformed nested json', () => {
    const result = parseDashboard({ ...FULL, ventasPorMesJson: 'not json' });
    expect(result!.ventasPorMes).toEqual([]);
  });

  it('coerces string numbers', () => {
    const result = parseDashboard({ ...FULL, ventasPeriodo: '250.50' });
    expect(result!.ventasPeriodo).toBe(250.5);
  });

  it('returns null for a body that is not an object', () => {
    expect(parseDashboard(null)).toBeNull();
    expect(parseDashboard('nope')).toBeNull();
  });
});
