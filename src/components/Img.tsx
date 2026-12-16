import type { ImgHTMLAttributes } from 'react';
import { asset } from '@/lib/asset';
import manifest from '@/data/images.json';

const IMAGES = manifest as Record<string, { w: number; h: number; sm?: number }>;

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & {
  /** Path inside /public/assets, e.g. "cars/ext-profile.webp". */
  src: string;
  priority?: boolean;
};

/**
 * Lazy, async-decoded image. Intrinsic size and the smaller variant come from the
 * generated manifest (src/data/images.json), so there is no layout shift and
 * phones download the lighter file.
 */
export function Img({ src, priority, alt = '', sizes = '100vw', ...rest }: Props) {
  const meta = IMAGES[src];
  const srcSet = meta?.sm ? `${asset(src.replace(/\.webp$/, '-sm.webp'))} ${meta.sm}w, ${asset(src)} ${meta.w}w` : undefined;
  return (
    <img
      src={asset(src)}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      width={meta?.w}
      height={meta?.h}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : undefined}
      draggable={false}
      {...rest}
    />
  );
}
