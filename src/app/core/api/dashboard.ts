/**
 * GET /Dashboard/resumen
 *
 * The endpoint returns numeric totals plus three JSON payloads serialised as
 * strings (ventasPorMesJson, topReceptoresJson, cxcVencimientoJson), so a client
 * has to parse twice. When the company has no data the whole body is replaced
 * by { codigo, mensaje }.
 */
import { repairMojibake } from '../format/mojibake';

export interface MonthTotal {  mes: number;
  total: number;
}

export interface ReceptorTotal {
  nombre: string;
  total: number;
}

export interface AgingBucket {
  bucket: string;
  monto: number;
}

export interface DashboardSummary {
  codEmpresa: number;
  anio: number;
  mes: number;
  ventasPeriodo: number;
  documentosPeriodo: number;
  cxcPendiente: number;
  cxcVencida: number;
  inventarioValorizado: number;
  ivaPorPagar: number;
  costoPlanilla: number;
  ventasPorMes: MonthTotal[];
  topReceptores: ReceptorTotal[];
  cxcVencimiento: AgingBucket[];
}

function toNumber(value: unknown): number {
  const parsed = typeof value === 'string' ? Number(value) : value;
  return typeof parsed === 'number' && Number.isFinite(parsed) ? parsed : 0;
}

function parseList<T>(value: unknown, pick: (row: Record<string, unknown>) => T | null): T[] {
  let rows: unknown = value;

  // The field arrives as a JSON string; tolerate an already-decoded array too.
  if (typeof rows === 'string') {
    try {
      rows = JSON.parse(rows);
    } catch {
      return [];
    }
  }

  if (!Array.isArray(rows)) return [];

  const result: T[] = [];
  for (const row of rows) {
    if (row === null || typeof row !== 'object') continue;
    const picked = pick(row as Record<string, unknown>);
    if (picked) result.push(picked);
  }
  return result;
}

export function parseDashboard(body: unknown): DashboardSummary | null {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) return null;

  const payload = body as Record<string, unknown>;

  // "Sin datos." envelope: no totals at all.
  if (!('ventasPeriodo' in payload)) return null;

  return {
    codEmpresa: toNumber(payload['codEmpresa']),
    anio: toNumber(payload['anio']),
    mes: toNumber(payload['mes']),
    ventasPeriodo: toNumber(payload['ventasPeriodo']),
    documentosPeriodo: toNumber(payload['documentosPeriodo']),
    cxcPendiente: toNumber(payload['cxcPendiente']),
    cxcVencida: toNumber(payload['cxcVencida']),
    inventarioValorizado: toNumber(payload['inventarioValorizado']),
    ivaPorPagar: toNumber(payload['ivaPorPagar']),
    costoPlanilla: toNumber(payload['costoPlanilla']),
    ventasPorMes: parseList(payload['ventasPorMesJson'], (row) => ({
      mes: toNumber(row['mes']),
      total: toNumber(row['total']),
    })),
    topReceptores: parseList(payload['topReceptoresJson'], (row) => ({
      nombre: typeof row['nombre'] === 'string' ? row['nombre'] : '',
      total: toNumber(row['total']),
    })),
    cxcVencimiento: parseList(payload['cxcVencimientoJson'], (row) => ({
      bucket: typeof row['bucket'] === 'string' ? repairMojibake(row['bucket']) : '',
      monto: toNumber(row['monto']),
    })),
  };
}
