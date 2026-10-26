/**
 * Port of the backend's SimpleCrypt / the web client's AsciiShiftService.
 *
 * Stored credentials live in `aut_usuarios.clave` already shifted by 128, and
 * `AUT_VERIFICAR_AUTENTICACION` compares the received value verbatim. The
 * readable password must therefore be shifted before it leaves the client.
 *
 * The shift is its own inverse: 128 is added below the ASCII boundary and
 * subtracted above it, so applying it twice returns the original string.
 */
export function asciiShift(value: string): string {
  if (!value) return '';

  let shifted = '';
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);
    shifted += String.fromCharCode(code < 128 ? code + 128 : code - 128);
  }
  return shifted;
}
