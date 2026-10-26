export type LoginOutcome =
  | { kind: 'session'; token: string }
  | { kind: 'twoFactor'; usuario: string }
  | { kind: 'error'; message: string };

const GENERIC_ERROR = 'No se pudo iniciar sesión.';

function firstString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) return value;
  }
  return undefined;
}

/**
 * LoginController answers with three different shapes:
 *   200 { token }
 *   200 { requiere2FA: true, usuario }
 *   400 { respuesta } — and, on its exception branch, 400 { token: ex.Message }
 *
 * The status is therefore part of the contract: a field named `token` only
 * carries a token on success. On any non-2xx it is an error message.
 */
export function interpretLoginResponse(status: number, body: unknown): LoginOutcome {
  const payload = (body ?? {}) as Record<string, unknown>;
  const ok = status >= 200 && status < 300;

  if (!ok) {
    const message = firstString(payload['respuesta'], payload['mensaje'], payload['token']);
    return { kind: 'error', message: message ?? GENERIC_ERROR };
  }

  // Checked before the token so a 2FA challenge is never mistaken for a session.
  if (payload['requiere2FA'] === true) {
    return {
      kind: 'twoFactor',
      usuario: typeof payload['usuario'] === 'string' ? payload['usuario'] : '',
    };
  }

  const token = payload['token'];
  if (typeof token === 'string' && token.length > 0) {
    return { kind: 'session', token };
  }

  return { kind: 'error', message: GENERIC_ERROR };
}
