import { describe, it, expect } from 'vitest';
import { interpretLoginResponse } from './login-response';

describe('interpretLoginResponse', () => {
  it('treats a 200 with a token as an authenticated session', () => {
    expect(interpretLoginResponse(200, { token: 'jwt.value' })).toEqual({
      kind: 'session',
      token: 'jwt.value',
    });
  });

  // The backend can interrupt a valid login for 2FA. This is NOT a session.
  it('reports the two-factor challenge instead of a session', () => {
    expect(interpretLoginResponse(200, { requiere2FA: true, usuario: 'jperez' })).toEqual({
      kind: 'twoFactor',
      usuario: 'jperez',
    });
  });

  it('surfaces the business message from a 400 respuesta body', () => {
    expect(interpretLoginResponse(400, { respuesta: 'Usuario Bloqueado' })).toEqual({
      kind: 'error',
      message: 'Usuario Bloqueado',
    });
  });

  // LoginController returns { token: ex.Message } on its exception branch, so the
  // error text can arrive under a key normally used for success.
  it('reads a token-shaped field as an error when the status is not 200', () => {
    expect(interpretLoginResponse(400, { token: 'Object reference not set' })).toEqual({
      kind: 'error',
      message: 'Object reference not set',
    });
  });

  it('falls back to a generic message for an unrecognised body', () => {
    const result = interpretLoginResponse(500, null);
    expect(result.kind).toBe('error');
  });

  // JwtService returns the full header value ("Bearer eyJ...") in the token
  // field, so a client that prepends its own "Bearer " sends an invalid header.
  it('strips the scheme prefix the backend includes in the token field', () => {
    expect(interpretLoginResponse(200, { token: 'Bearer eyJhbGci.eyJzdWIi.sig' })).toEqual({
      kind: 'session',
      token: 'eyJhbGci.eyJzdWIi.sig',
    });
  });

  it('leaves a bare token untouched', () => {
    expect(interpretLoginResponse(200, { token: 'eyJhbGci.eyJzdWIi.sig' })).toEqual({
      kind: 'session',
      token: 'eyJhbGci.eyJzdWIi.sig',
    });
  });

  it('tolerates a lowercase prefix and surrounding spaces', () => {
    expect(interpretLoginResponse(200, { token: '  bearer  eyJ.a.b  ' })).toEqual({
      kind: 'session',
      token: 'eyJ.a.b',
    });
  });

  it('rejects a token field that holds only the scheme', () => {
    expect(interpretLoginResponse(200, { token: 'Bearer ' }).kind).toBe('error');
  });
});
