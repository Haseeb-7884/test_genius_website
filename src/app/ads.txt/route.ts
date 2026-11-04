// Serves https://testgenius.pk/ads.txt as plain text.
// Set NEXT_PUBLIC_ADSENSE_PUB_ID (e.g. pub-1234567890123456) in Netlify; until
// then it serves a comments-only file (valid, returns 200).
export const revalidate = 3600;

export function GET() {
  const pub = (process.env.NEXT_PUBLIC_ADSENSE_PUB_ID || '').trim();
  if (!/^pub-\d{10,20}$/.test(pub)) {
    // No publisher ID configured yet — a comments-only ads.txt is valid and returns 200.
    return new Response('# ads.txt for testgenius.pk — no seller entries yet (AdSense not configured).\n', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
  return new Response(`google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
