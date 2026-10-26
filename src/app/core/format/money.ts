const USD = new Intl.NumberFormat('es-SV', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

/** Amounts are USD with two decimals; a non-number renders as 0, never "NaN". */
export function formatMoney(value: number): string {
  return USD.format(Number.isFinite(value) ? value : 0);
}

export function monthLabel(mes: number, anio: number): string {
  const name = MONTHS[mes - 1] ?? '';
  return name ? `${name} ${anio}` : String(anio);
}
