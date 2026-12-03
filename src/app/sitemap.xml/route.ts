import { buildSitemap } from '../../lib/buildSitemap';
import { memoCached } from '../../lib/memoryCache';

// https://testgenius.pk/sitemap.xml — a plain route (not Next's cached sitemap file) so the
// content can never get frozen at deploy time again.
//  - Built from the live database; the server keeps each build for 10 minutes (keeps database reads low), then rebuilds it.
//  - The <!-- generated ... --> comment and the x-sitemap-generated header show exactly when
//    the file was built, so freshness can be checked in seconds.
export const dynamic = 'force-dynamic';
export const revalidate = 0;

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export async function GET() {
  const { entries, generated } = await memoCached('sitemap', 10 * 60 * 1000, async () => ({
    entries: await buildSitemap(),
    generated: new Date().toISOString(),
  }));
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n<!-- generated ${generated} | ${entries.length} urls -->\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    entries.map((e) => {
      const last = e.lastModified ? new Date(e.lastModified).toISOString() : '';
      return `<url><loc>${esc(e.url)}</loc>${last ? `<lastmod>${last}</lastmod>` : ''}` +
        `${e.changeFrequency ? `<changefreq>${e.changeFrequency}</changefreq>` : ''}` +
        `${e.priority !== undefined ? `<priority>${e.priority}</priority>` : ''}</url>`;
    }).join('\n') + `\n</urlset>\n`;
  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'x-sitemap-generated': generated,
      'x-sitemap-urls': String(entries.length),
    },
  });
}
