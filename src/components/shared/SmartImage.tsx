import { cldSrcSet, cldUrl, isCloudinary } from '../../lib/images';

interface Props {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Fill the (relative) parent box, like next/image's `fill`. */
  fill?: boolean;
  width?: number;
  height?: number;
  widths?: number[];
}

// Plain <img> with a Cloudinary srcset: phones download a small file, big
// screens a larger one, and nothing goes through the server-side optimizer.
// Works for any image host.
export default function SmartImage({ src, alt, className = '', sizes, priority, fill, width, height, widths = [480, 800, 1200] }: Props) {
  const maxW = widths[widths.length - 1];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={isCloudinary(src) ? cldUrl(src, maxW) : src}
      srcSet={cldSrcSet(src, widths)}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={`${fill ? 'absolute inset-0 w-full h-full ' : ''}${className}`}
    />
  );
}
