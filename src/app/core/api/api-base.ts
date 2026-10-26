import { Capacitor } from '@capacitor/core';

import { environment } from '../../../environments/environment';

/**
 * The Android emulator resolves "localhost" to the device itself, so the host
 * machine is reachable only through the documented 10.0.2.2 alias. A physical
 * device cannot reach the host at all without an explicit LAN address, so only
 * loopback is rewritten and remote hosts are left alone.
 */
export function resolveApiBase(base: string, platform: string): string {
  if (platform !== 'android') return base;

  let url: URL;
  try {
    url = new URL(base);
  } catch {
    return base;
  }

  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
    url.hostname = '10.0.2.2';
  }

  return url.toString().replace(/\/$/, '');
}

/** Resolved once at startup; every request and the interceptor share it. */
export const API_BASE = resolveApiBase(environment.apiUrl, Capacitor.getPlatform());
