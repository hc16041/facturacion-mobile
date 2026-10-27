/**
 * GET /CuentasPorCobrar/empresa (all accounts)
 * GET /CuentasPorCobrar/empresa/pendientes (only open ones)
 *
 * Both return the same flat shape. The company is pinned from the token.
 */
export interface CxcAccount {
  idCuenta: number;
  correlativoDte: number;
  codigoGeneracion: string;
  tipoDte: string;
  tipoLabel: string;
  totalDeuda: number;
  saldoPendiente: number;
  cantidadMeses: number;
  cuotaMensualEsperada: number;
  estado: string;
  nombreReceptor: string;
  fechaEmision: string;
  fechaVencimiento: string;
  diasVencidos: number;
  cantidadAbonos: number;
}

const TYPE_LABELS: Record<string, string> = {
  '01': 'Factura',
  '03': 'Crédito fiscal',
  '04': 'Nota de remisión',
  '05': 'Nota de crédito',
  '06': 'Nota de débito',
  '11': 'Factura de exportación',
  '14': 'Sujeto excluido',
};

function toNumber(value: unknown): number {
  const parsed = typeof value === 'string' ? Number(value) : value;
  return typeof parsed === 'number' && Number.isFinite(parsed) ? parsed : 0;
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : value === null || value === undefined ? '' : String(value);
}

/** Whole days between the due date and today; 0 when not overdue or unknown. */
function daysOverdue(dueIso: string, today: Date): number {
  if (!/^\d{4}-\d{2}-\d{2}/.test(dueIso)) return 0;

  const due = new Date(`${dueIso.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(due.getTime())) return 0;

  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diff = Math.floor((start.getTime() - due.getTime()) / 86_400_000);
  return diff > 0 ? diff : 0;
}

export function parseCxcList(body: unknown, today: Date = new Date()): CxcAccount[] {
  if (!Array.isArray(body)) return [];

  const accounts: CxcAccount[] = [];
  for (const item of body) {
    if (item === null || typeof item !== 'object') continue;

    const row = item as Record<string, unknown>;
    const tipoDte = text(row['tipoDte']);
    const fechaVencimiento = text(row['fechaVencimiento']);

    accounts.push({
      idCuenta: toNumber(row['idCuenta']),
      correlativoDte: toNumber(row['correlativoDte']),
      codigoGeneracion: text(row['codigoGeneracion']),
      tipoDte,
      tipoLabel: TYPE_LABELS[tipoDte] ?? `Tipo ${tipoDte}`,
      totalDeuda: toNumber(row['totalDeuda']),
      saldoPendiente: toNumber(row['saldoPendiente']),
      cantidadMeses: toNumber(row['cantidadMeses']),
      cuotaMensualEsperada: toNumber(row['cuotaMensualEsperada']),
      estado: text(row['estado']),
      nombreReceptor: text(row['nombreReceptor']),
      fechaEmision: text(row['fechaEmision']),
      fechaVencimiento,
      diasVencidos: daysOverdue(fechaVencimiento, today),
      cantidadAbonos: toNumber(row['cantidadAbonos']),
    });
  }

  return accounts;
}
