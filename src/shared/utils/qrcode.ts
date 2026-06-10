// src/shared/utils/qrcode.ts
import QRCode from 'qrcode';
import { env } from '../../config/env';

export async function generateQRCodeDataURL(cardUuid: string): Promise<string> {
  const publicUrl = `${env.APP_URL}/api/public/card/${cardUuid}`;
  return QRCode.toDataURL(publicUrl, {
    width: 300,
    margin: 2,
    color: { dark: '#000000', light: '#ffffff' },
  });
}

export function getCardPublicUrl(cardUuid: string): string {
  return `${env.APP_URL}/api/public/card/${cardUuid}`;
}

export function getCardQrUrl(cardUuid: string): string {
  return `${env.APP_URL}/api/public/card/${cardUuid}/qr`;
}