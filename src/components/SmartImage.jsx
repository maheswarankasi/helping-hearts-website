"use client";

import { useState } from 'react';
import Image from 'next/image';
import {
  cloudinarySrcSet,
  cloudinaryUrl,
  isCloudinaryUrl,
} from '@/lib/cloudinary';

// Must stay in sync with `images.remotePatterns` in next.config.mjs.
// Cloudinary is intentionally absent — see below.
const OPTIMISABLE_HOSTS = new Set(['images.unsplash.com']);

function canOptimise(src) {
  // Anything served from /public is local and always fine.
  if (src.startsWith('/')) return true;

  try {
    return OPTIMISABLE_HOSTS.has(new URL(src).hostname);
  } catch {
    return false;
  }
}

/**
 * Picks the right delivery strategy per image source and guards against
 * empty or broken image URLs so CMS deletions/edits never show broken images.
 */
export default function SmartImage({
  src,
  alt = '',
  fill = false,
  width,
  height,
  className = '',
  sizes,
  priority = false,
  quality,
  fallbackIcon = 'fa-solid fa-image',
}) {
  const cleanSrc = typeof src === 'string' ? src.trim() : '';
  const [failedSrc, setFailedSrc] = useState(null);

  if (!cleanSrc) return null;

  if (failedSrc === cleanSrc) {
    return (
      <div
        role="img"
        aria-label={alt || 'Image unavailable'}
        className={
          fill
            ? 'absolute inset-0 w-full h-full bg-brand-softblue dark:bg-[#142342] text-brand-blue/50 dark:text-blue-300/50 flex items-center justify-center'
            : `bg-brand-softblue dark:bg-[#142342] text-brand-blue/50 dark:text-blue-300/50 flex items-center justify-center rounded-xl ${className}`
        }
        style={!fill && width && height ? { width, height } : undefined}
      >
        <i className={`${fallbackIcon} text-2xl`} aria-hidden="true"></i>
      </div>
    );
  }

  const handleError = () => setFailedSrc(cleanSrc);

  if (isCloudinaryUrl(cleanSrc)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={cloudinaryUrl(cleanSrc, { width: width ?? 1200, quality })}
        srcSet={cloudinarySrcSet(cleanSrc, { quality })}
        sizes={sizes ?? (fill ? '100vw' : undefined)}
        alt={alt}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        draggable={false}
        onError={handleError}
        className={
          fill ? `absolute inset-0 w-full h-full ${className}` : className
        }
      />
    );
  }

  if (!canOptimise(cleanSrc)) {
    return (
      // Deliberately a raw <img>: this is the fallback for hosts the image
      // optimiser is not configured for, where next/image would throw.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={cleanSrc}
        alt={alt}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        onError={handleError}
        className={
          fill ? `absolute inset-0 w-full h-full ${className}` : className
        }
      />
    );
  }

  return (
    <Image
      src={cleanSrc}
      alt={alt}
      {...(fill ? { fill: true } : { width, height })}
      sizes={sizes}
      priority={priority}
      quality={quality}
      draggable={false}
      onError={handleError}
      className={className}
    />
  );
}
