import { describe, expect, it } from 'vitest';

import { buildConsumerFinalDte, ConsumerFinalDteInput } from './invoice-dte';

const INPUT: ConsumerFinalDteInput = {
  receiverId: 17,
  establishmentId: 3,
  pointOfSaleId: 8,
  operationCondition: 1,
  issueDate: '2026-11-08',
  lines: [
    {
      product: {
        id: 42,
        codigo: 'SRV-01',
        uniMedida: 99,
        descripcion: 'Servicio técnico',
        precioUni: 113,
        montoDescu: 0,
        ventaNoSuj: 0,
        ventaExenta: 0,
        ventaGravada: 113,
        psv: 0,
        noGravado: 0,
        tipoItem: 2,
        estado: true,
      },
      quantity: 2,
    },
  ],
};

describe('buildConsumerFinalDte', () => {
  it('builds the same type-01 contract sent by the Angular web client', () => {
    const request = buildConsumerFinalDte(INPUT);

    expect(request.identificacion).toEqual({
      tipoDte: '01',
      fechaEmision: '2026-11-08T00:00:00.000Z',
      codreceptor: 17,
      idEstablecimiento: 3,
      idPuntoVenta: 8,
      codusuario: '0',
      codempresa: 0,
    });
    expect(request.cuerpoDocumento).toEqual([
      {
        tipoItem: 2,
        numeroDocumento: '',
        cantidad: 2,
        codigo: 'SRV-01',
        codTributo: '',
        uniMedida: 99,
        descripcion: 'Servicio técnico',
        precioUni: 113,
        montoDescu: 0,
        ventaNoSuj: 0,
        ventaExenta: 0,
        ventaGravada: 226,
        psv: 0,
        noGravado: 0,
        ivaItem: (226 / 1.13) * 0.13,
        correlativo: 0,
      },
    ]);
    expect(request.resumen).toMatchObject({
      totalGravada: 226,
      subTotalVentas: 226,
      subTotal: 226,
      montoTotalOperacion: 226,
      totalPagar: 226,
      totalIva: 26,
      totalLetras: '',
      condicionOperacion: 1,
      tributos: [],
    });
  });

  it('rejects missing catalog selections and invalid quantities before sending', () => {
    expect(() => buildConsumerFinalDte({ ...INPUT, receiverId: 0 })).toThrow(/receiver/i);
    expect(() => buildConsumerFinalDte({ ...INPUT, pointOfSaleId: 0 })).toThrow(/location/i);
    expect(() => buildConsumerFinalDte({
      ...INPUT,
      lines: [{ ...INPUT.lines[0], quantity: 0 }],
    })).toThrow(/quantity/i);
  });

  it('rejects discounted products instead of emitting inconsistent totals', () => {
    const product = { ...INPUT.lines[0].product, montoDescu: 1 };
    expect(() => buildConsumerFinalDte({ ...INPUT, lines: [{ product, quantity: 1 }] }))
      .toThrow(/discount/i);
  });

  it('matches web rounding by summing unrounded IVA before rounding the total', () => {
    const product = { ...INPUT.lines[0].product, precioUni: 1, ventaGravada: 1 };
    const request = buildConsumerFinalDte({
      ...INPUT,
      lines: [1, 2, 3].map((id) => ({
        product: { ...product, id, codigo: `P-${id}` },
        quantity: 1,
      })),
    });
    const webLineIva = (1 / 1.13) * 0.13;

    expect(request.cuerpoDocumento.map((line) => line['ivaItem']))
      .toEqual([webLineIva, webLineIva, webLineIva]);
    expect(request.resumen['totalIva']).toBe(0.35);
  });
});
