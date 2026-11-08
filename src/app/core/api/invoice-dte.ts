export interface InvoiceProduct {
  id: number;
  codigo: string;
  uniMedida: number;
  descripcion: string;
  precioUni: number;
  montoDescu: number;
  ventaNoSuj: number;
  ventaExenta: number;
  ventaGravada: number;
  psv: number;
  noGravado: number;
  tipoItem: number;
  estado: boolean;
}

export interface InvoiceLineInput {
  product: InvoiceProduct;
  quantity: number;
}

export interface ConsumerFinalDteInput {
  receiverId: number;
  establishmentId: number;
  pointOfSaleId: number;
  operationCondition: number;
  issueDate: string;
  lines: InvoiceLineInput[];
}

export interface ConsumerFinalDteRequest {
  identificacion: {
    tipoDte: '01';
    fechaEmision: string;
    codreceptor: number;
    idEstablecimiento: number;
    idPuntoVenta: number;
    codusuario: string;
    codempresa: number;
  };
  documentosRelacionados: unknown[];
  cuerpoDocumento: Array<Record<string, string | number>>;
  resumen: Record<string, string | number | unknown[]>;
}

const IVA_RATE = 0.13;

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Builds only the DTE 01 wire contract already accepted by the web API. */
export function buildConsumerFinalDte(input: ConsumerFinalDteInput): ConsumerFinalDteRequest {
  if (input.receiverId <= 0) throw new Error('Select a receiver.');
  if (input.establishmentId <= 0 || input.pointOfSaleId <= 0) {
    throw new Error('Select a valid location.');
  }
  if (!Number.isInteger(input.operationCondition) || input.operationCondition <= 0) {
    throw new Error('Select an operation condition.');
  }
  if (!input.lines.length) throw new Error('Add at least one product.');

  const lines = input.lines.map(({ product, quantity }) => {
    if (!Number.isFinite(quantity) || quantity <= 0) throw new Error('Quantity must be greater than zero.');
    if (!product.codigo?.trim()) throw new Error('The selected product has no code.');
    if (product.montoDescu !== 0) throw new Error('Products with discounts must be invoiced from the web app.');

    const ventaNoSuj = product.ventaNoSuj * quantity;
    const ventaExenta = product.ventaExenta * quantity;
    const ventaGravada = product.ventaGravada * quantity;
    const ivaItem = (ventaGravada / (1 + IVA_RATE)) * IVA_RATE;

    return {
      wire: {
        tipoItem: product.tipoItem,
        numeroDocumento: '',
        cantidad: quantity,
        codigo: product.codigo,
        codTributo: '',
        uniMedida: product.uniMedida || 0,
        descripcion: product.descripcion,
        precioUni: product.precioUni,
        montoDescu: product.montoDescu * quantity,
        ventaNoSuj,
        ventaExenta,
        ventaGravada,
        psv: product.psv,
        noGravado: product.noGravado,
        ivaItem,
        correlativo: 0,
      },
      ventaNoSuj,
      ventaExenta,
      ventaGravada,
      ivaItem,
    };
  });

  const totalNoSuj = lines.reduce((sum, line) => sum + line.ventaNoSuj, 0);
  const totalExenta = lines.reduce((sum, line) => sum + line.ventaExenta, 0);
  const totalGravada = lines.reduce((sum, line) => sum + line.ventaGravada, 0);
  const subtotal = roundMoney(totalNoSuj + totalExenta + totalGravada);
  const totalIva = roundMoney(lines.reduce((sum, line) => sum + line.ivaItem, 0));

  return {
    identificacion: {
      tipoDte: '01',
      fechaEmision: `${input.issueDate}T00:00:00.000Z`,
      codreceptor: input.receiverId,
      idEstablecimiento: input.establishmentId,
      idPuntoVenta: input.pointOfSaleId,
      codusuario: '0',
      codempresa: 0,
    },
    documentosRelacionados: [],
    cuerpoDocumento: lines.map((line) => line.wire),
    resumen: {
      totalNoSuj: roundMoney(totalNoSuj),
      totalExenta: roundMoney(totalExenta),
      totalGravada: roundMoney(totalGravada),
      subTotalVentas: subtotal,
      descuNoSuj: 0,
      descuExenta: 0,
      descuGravada: 0,
      porcentajeDescuento: 0,
      totalDescu: 0,
      subTotal: subtotal,
      ivaPerci1: 0,
      ivaRete1: 0,
      reteRenta: 0,
      montoTotalOperacion: subtotal,
      totalNoGravado: 0,
      totalPagar: subtotal,
      totalLetras: '',
      totalIva,
      saldoFavor: 0,
      condicionOperacion: input.operationCondition,
      numPagoElectronico: '',
      tributos: [],
      correlativo: 0,
    },
  };
}
