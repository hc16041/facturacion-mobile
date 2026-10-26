import { describe, it, expect } from 'vitest';
import { resolveApiBase } from './api-base';

describe('resolveApiBase', () => {
  it('leaves the base untouched outside Android', () => {
    expect(resolveApiBase('http://localhost:5055', 'web')).toBe('http://localhost:5055');
    expect(resolveApiBase('http://localhost:5055', 'ios')).toBe('http://localhost:5055');
  });

  // The emulator resolves "localhost" to the device itself, so the host machine
  // is reachable only through the 10.0.2.2 alias.
  it('maps host loopback to the emulator alias on Android', () => {
    expect(resolveApiBase('http://localhost:5055', 'android')).toBe('http://10.0.2.2:5055');
    expect(resolveApiBase('http://127.0.0.1:5055', 'android')).toBe('http://10.0.2.2:5055');
  });

  it('never rewrites a real remote host', () => {
    expect(resolveApiBase('https://api.example.com', 'android')).toBe('https://api.example.com');
  });

  it('keeps the scheme, port and path', () => {
    expect(resolveApiBase('https://localhost:8443/api', 'android')).toBe(
      'https://10.0.2.2:8443/api',
    );
  });

  it('returns the input when it cannot be parsed', () => {
    expect(resolveApiBase('not a url', 'android')).toBe('not a url');
  });
});
