// Serves https://testgenius.pk/ads.txt as plain text: exactly one Google AdSense seller line.
import { ADSENSE_PUB_ID } from '../../lib/adsense';

export const revalidate = 3600;

export function GET() {
  return new Response(`google.com, ${ADSENSE_PUB_ID}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
