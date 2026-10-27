import { describe, it, expect } from 'vitest';
import { parseDteList, dteTypeLabel } from './dte';

const ROW = {
  correlativo: 2391,
  tipoDte: '01',
  codigoGeneracion: '6947CF66-09E9-444E-9045-BB97B762C422',
  numeroControl: 'DTE-01-M001P000-000000000000069',
  selloRecepcion: '',
  fecEmi: '2026-10-18',
  horEmi: '22:01:42',
  totalNoSuj: 0.0,
  totalExenta: 0.0,
  totalGravada: 150.0,
  subTotalVentas: 150.0,
  subTotal: 150.0,
  ivaPerci1: 0.0,
  ivaRete1: 0.0,
  reteRenta: 0.0,
  montoTotalOperacion: 169.5,
  totalPagar: 169.5,
  estadoDocumento: 'PROCESADO',
  codusuario: '3',
  envioCorreo: false,
  fechaEnvioCorreo: '1900-01-01T00:00:00',
};

describe('parseDteList', () => {
  it('maps the documented columns', () => {
    const [row] = parseDteList([ROW]);

    expect(row.correlativo).toBe(2391);
    expect(row.tipoDte).toBe('01');
    expect(row.tipoLabel).toBe('Factura');
    expect(row.fecEmi).toBe('2026-10-18');
    expect(row.totalPagar).toBe(169.5);
    expect(row.estado).toBe('PROCESADO');
  });

  // The API uses 1900-01-01 as "never sent" instead of null.
  it('treats the 1900 sentinel as not sent', () => {
    expect(parseDteList([ROW])[0].fechaEnvioCorreo).toBeNull();

    const sent = parseDteList([{ ...ROW, fechaEnvioCorreo: '2026-10-18T10:00:00' }])[0];
    expect(sent.fechaEnvioCorreo).toBe('2026-10-18T10:00:00');
  });

  it('normalises the state to upper case', () => {
    const [row] = parseDteList([{ ...ROW, estadoDocumento: 'rechazado' }]);
    expect(row.estado).toBe('RECHAZADO');
  });

  it('coerces numbers sent as strings', () => {
    const [row] = parseDteList([{ ...ROW, totalPagar: '169.50' }]);
    expect(row.totalPagar).toBe(169.5);
  });

  it('returns an empty list for a non-array body', () => {
    expect(parseDteList(null)).toEqual([]);
    expect(parseDteList({ codigo: 0 })).toEqual([]);
  });

  it('skips rows that are not objects', () => {
    expect(parseDteList([null, 5, ROW])).toHaveLength(1);
  });
});

describe('dteTypeLabel', () => {
  it('names the codes the company actually emits', () => {
    expect(dteTypeLabel('01')).toBe('Factura');
    expect(dteTypeLabel('03')).toBe('Crédito fiscal');
    expect(dteTypeLabel('04')).toBe('Nota de remisión');
    expect(dteTypeLabel('05')).toBe('Nota de crédito');
  });

  it('falls back to the raw code when unknown', () => {
    expect(dteTypeLabel('99')).toBe('Tipo 99');
  });
});
