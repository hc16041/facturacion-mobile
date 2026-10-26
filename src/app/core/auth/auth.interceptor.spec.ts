import { describe, it, expect } from 'vitest';
import { isOwnApi } from './auth.interceptor';

const BASE = 'https://api.example.com';

describe('isOwnApi', () => {
  it('accepts paths resolved against the configured base', () => {
    expect(isOwnApi('/Dashboard/resumen', BASE)).toBe(true);
  });

  it('accepts an absolute url on the same origin', () => {
    expect(isOwnApi('https://api.example.com/api/Login/Login', BASE)).toBe(true);
  });

  // The bearer token must never travel to a lookalike host.
  it('rejects a host that only shares the prefix', () => {
    expect(isOwnApi('https://api.example.com.evil.test/steal', BASE)).toBe(false);
  });

  it('rejects a different origin', () => {
    expect(isOwnApi('http://localhost:4200/api/x', BASE)).toBe(false);
  });

  it('rejects a different scheme on the same host', () => {
    expect(isOwnApi('http://api.example.com/api/x', BASE)).toBe(false);
  });

  it('fails closed on a url that cannot be parsed', () => {
    expect(isOwnApi('http://[::1', BASE)).toBe(false);
  });
});
