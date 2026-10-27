import { describe, it, expect } from 'vitest';
import { parseCxcList } from './cxc';

const ROW = {
  idCuenta: 3,
  codEmpresa: 2,
  correlativoDte: 2370,
  codigoGeneracion: 'C863807B-5C18-410B-9033-D8019CADAF1B',
  tipoDte: '03',
  totalDeuda: 250.0,
  saldoPendiente: 250.0,
  cantidadMeses: 3,
  cuotaMensualEsperada: 85.85,
  estado: 'Pendiente',
  idEstado: 1,
  codReceptor: 10,
  nombreReceptor: 'COPNTRIBUYENTE',
  fechaEmision: '2026-07-03T00:00:00',
  fechaVencimiento: '2026-10-03T00:00:00',
  cantidadAbonos: 0,
};

describe('parseCxcList', () => {
  // Fixed "today" so the overdue maths is deterministic.
  const TODAY = new Date('2026-07-01T00:00:00');

  it('maps the account fields', () => {
    const [account] = parseCxcList([ROW], TODAY);

    expect(account.idCuenta).toBe(3);
    expect(account.saldoPendiente).toBe(250);
    expect(account.totalDeuda).toBe(250);
    expect(account.cuotaMensualEsperada).toBe(85.85);
    expect(account.nombreReceptor).toBe('COPNTRIBUYENTE');
    expect(account.estado).toBe('Pendiente');
    expect(account.tipoLabel).toBe('Crédito fiscal');
    expect(account.diasVencidos).toBe(0);
  });

  it('counts the days overdue against a supplied date', () => {
    const [account] = parseCxcList([ROW], new Date('2026-10-13T00:00:00'));
    expect(account.diasVencidos).toBe(10);
  });

  it('coerces numbers sent as strings', () => {
    const [account] = parseCxcList([{ ...ROW, saldoPendiente: '125.50' }], TODAY);
    expect(account.saldoPendiente).toBe(125.5);
  });

  it('returns an empty list for a non-array body', () => {
    expect(parseCxcList(null)).toEqual([]);
    expect(parseCxcList({ codigo: 0 })).toEqual([]);
  });

  it('skips entries that are not objects', () => {
    expect(parseCxcList([null, 7, ROW], TODAY)).toHaveLength(1);
  });

  it('handles a missing due date without throwing', () => {
    const [account] = parseCxcList([{ ...ROW, fechaVencimiento: null }], TODAY);
    expect(account.fechaVencimiento).toBe('');
    expect(account.diasVencidos).toBe(0);
  });
});
