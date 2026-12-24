import { Download, ExternalLink, FileText, Newspaper } from 'lucide-react';

// Optional "Official advertisement" block on a job page. The admin attaches the
// original ad (image, PDF or any file) in the portal; nothing renders without it.

const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)(\?|$)/i;

function isImage(url: string) {
  return IMAGE_EXT.test(url) || /res\.cloudinary\.com\/[^/]+\/image\/upload\/(?!.*\.pdf(\?|$))/i.test(url);
}

// Cloudinary image URLs accept transforms: a light preview and a forced download.
function cloudinaryTransform(url: string, t: string) {
  return url.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)/, `$1${t}/`);
}

function fileLabel(url: string, name?: string | null) {
  const base = (name || url).split('?')[0].split('/').pop() || '';
  const ext = base.includes('.') ? base.split('.').pop() || '' : '';
  return ext && ext.length <= 5 ? ext.toUpperCase() : 'FILE';
}

export default function OfficialAdvertisement({ url, name, title }: { url?: string | null; name?: string | null; title: string }) {
  if (!url || !/^https?:\/\//i.test(url)) return null;
  const image = isImage(url);
  // Cloudinary image URLs can be resized and force-downloaded; other links are used as they are.
  const cld = /res\.cloudinary\.com\/[^/]+\/image\/upload\//i.test(url);
  const kind = image ? 'Image' : fileLabel(url, name);
  const btn = 'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer';

  return (
    <section aria-labelledby="official-ad" className="mt-6 min-w-0 max-w-full overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-white/[0.03] p-4 sm:p-5">
      <div className="flex items-center gap-3 mb-3">
        <span className="flex-shrink-0 w-9 h-9 rounded-xl bg-[#7c3aed]/10 text-[#7c3aed] dark:text-purple-300 flex items-center justify-center">
          <Newspaper className="w-5 h-5" />
        </span>
        <div className="min-w-0">
          <h2 id="official-ad" className="text-base font-bold text-[#1e3a5f] dark:text-white leading-snug">Official advertisement</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Check the original ad before you apply.</p>
        </div>
      </div>

      {image ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="block w-full max-w-full rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0a0f1e] cursor-zoom-in" title="Open full size">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cld ? cloudinaryTransform(url, 'f_auto,q_auto,c_limit,w_900') : url}
            alt={`Official advertisement: ${title}`}
            loading="lazy"
            decoding="async"
            className="block w-full max-w-full h-auto max-h-[28rem] object-contain"
          />
        </a>
      ) : (
        <div className="flex items-center gap-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0a0f1e] p-3">
          <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-500 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{name || 'Official advertisement'}</p>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">{kind}</p>
          </div>
        </div>
      )}

      <div className="mt-3 grid grid-cols-1 sm:flex sm:flex-wrap gap-2">
        <a href={url} target="_blank" rel="noopener noreferrer" className={`${btn} bg-[#1e3a5f] text-white hover:bg-[#16304f] dark:bg-purple-600 dark:hover:bg-purple-500`}>
          <ExternalLink className="w-4 h-4" /> {image ? 'View full size' : `Open ${kind}`}
        </a>
        {image && cld && (
          <a href={cloudinaryTransform(url, 'fl_attachment')} rel="noopener noreferrer" className={`${btn} border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5`}>
            <Download className="w-4 h-4" /> Download
          </a>
        )}
      </div>
    </section>
  );
}
