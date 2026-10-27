/**
 * POST /api/ListadoDTE/ObtenerListadoDTE
 *
 * Returns a flat array; the company is pinned server-side from the token, so
 * codempresa in the body is ignored.
 */
export interface DteRow {
  correlativo: number;
  tipoDte: string;
  tipoLabel: string;
  codigoGeneracion: string;
  numeroControl: string;
  selloRecepcion: string;
  fecEmi: string;
  horEmi: string;
  montoTotalOperacion: number;
  totalPagar: number;
  estado: string;
  usuario: string;
  fechaEnvioCorreo: string | null;
}

const TYPE_LABELS: Record<string, string> = {
  '01': 'Factura',
  '03': 'Crédito fiscal',
  '04': 'Nota de remisión',
  '05': 'Nota de crédito',
  '06': 'Nota de débito',
  '07': 'Comprobante de retención',
  '08': 'Comprobante de liquidación',
  '09': 'Documento contable de liquidación',
  '11': 'Factura de exportación',
  '14': 'Factura de sujeto excluido',
  '15': 'Comprobante de donación',
};

export function dteTypeLabel(code: string): string {
  return TYPE_LABELS[code] ?? `Tipo ${code}`;
}

function toNumber(value: unknown): number {
  const parsed = typeof value === 'string' ? Number(value) : value;
  return typeof parsed === 'number' && Number.isFinite(parsed) ? parsed : 0;
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : value === null || value === undefined ? '' : String(value);
}

/** The API sends 1900-01-01 for "no email was ever sent". */
function sentDate(value: unknown): string | null {
  const raw = text(value);
  if (!raw) return null;
  return raw.startsWith('1900-01-01') ? null : raw;
}

export function parseDteList(body: unknown): DteRow[] {
  if (!Array.isArray(body)) return [];

  const rows: DteRow[] = [];
  for (const item of body) {
    if (item === null || typeof item !== 'object') continue;

    const row = item as Record<string, unknown>;
    const tipoDte = text(row['tipoDte']);

    rows.push({
      correlativo: toNumber(row['correlativo']),
      tipoDte,
      tipoLabel: dteTypeLabel(tipoDte),
      codigoGeneracion: text(row['codigoGeneracion']),
      numeroControl: text(row['numeroControl']),
      selloRecepcion: text(row['selloRecepcion']),
      fecEmi: text(row['fecEmi']),
      horEmi: text(row['horEmi']),
      montoTotalOperacion: toNumber(row['montoTotalOperacion']),
      totalPagar: toNumber(row['totalPagar']),
      estado: text(row['estadoDocumento']).toUpperCase(),
      usuario: text(row['codusuario']),
      fechaEnvioCorreo: sentDate(row['fechaEnvioCorreo']),
    });
  }

  return rows;
}
