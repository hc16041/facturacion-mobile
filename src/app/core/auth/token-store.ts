import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

const TOKEN_KEY = 'auth.token';
const USUARIO_KEY = 'auth.usuario';

/**
 * Sessions live in the platform store, not cookies. A WebView drops cookies on
 * app kill and behaves differently per platform, so the token is persisted with
 * Capacitor Preferences (native storage, localStorage fallback on web).
 */
@Injectable({ providedIn: 'root' })
export class TokenStore {
  async readToken(): Promise<string | null> {
    const { value } = await Preferences.get({ key: TOKEN_KEY });
    return value ?? null;
  }

  async readUsuario(): Promise<string | null> {
    const { value } = await Preferences.get({ key: USUARIO_KEY });
    return value ?? null;
  }

  async save(token: string, usuario: string): Promise<void> {
    await Preferences.set({ key: TOKEN_KEY, value: token });
    await Preferences.set({ key: USUARIO_KEY, value: usuario });
  }

  async clear(): Promise<void> {
    await Preferences.remove({ key: TOKEN_KEY });
    await Preferences.remove({ key: USUARIO_KEY });
  }
}
