const MOJIBAKE_PATTERN = /[\u00c2-\u00c3][\u0080-\u00bf]/;

/**
 * The dashboard payload arrives with UTF-8 bytes decoded as Latin-1, so
 * "Al día" comes back as "Al dÃ­a". This repairs only strings that actually
 * show the double-encoding pattern, which makes it safe to leave in place: once
 * the backend serialises correctly, the pattern never matches and the value is
 * returned untouched.
 *
 * Workaround, not a fix. The origin is the JSON assembly of the dashboard
 * endpoint, not this client.
 */
export function repairMojibake(value: string): string {
  if (!MOJIBAKE_PATTERN.test(value)) return value;

  try {
    const bytes = Uint8Array.from(value, (char) => char.charCodeAt(0) & 0xff);
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return value;
  }
}
