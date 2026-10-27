import { CapacitorHttp } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

import { API_ROUTES, apiUrl } from './api-routes';

/**
 * The receipt is rendered by the backend and returned as a PDF stream. It never
 * touches the WebView: the response is fetched natively, written to the app
 * cache and handed to the system share sheet, so the user can send it through
 * whatever they already use.
 */
export async function shareDteReceipt(
  correlativo: number,
  codigoGeneracion: string,
  token: string | null,
): Promise<void> {
  if (!token) throw new Error('Sin sesión.');

  const response = await CapacitorHttp.post({
    url: apiUrl(API_ROUTES.dtePdf),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    data: { correlativo },
    responseType: 'blob',
  });

  if (response.status !== 200 || typeof response.data !== 'string') {
    throw new Error(`El servidor respondió ${response.status}.`);
  }

  // Capacitor returns binary payloads base64-encoded.
  const safeName = (codigoGeneracion || `dte-${correlativo}`).replace(/[^A-Za-z0-9-]/g, '');
  const written = await Filesystem.writeFile({
    path: `${safeName}.pdf`,
    data: response.data,
    directory: Directory.Cache,
    recursive: true,
  });

  await Share.share({
    title: `DTE ${correlativo}`,
    url: written.uri,
    dialogTitle: 'Compartir comprobante',
  });
}
