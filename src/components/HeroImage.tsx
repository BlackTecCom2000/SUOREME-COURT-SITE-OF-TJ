import { useCallback, useState } from 'react';

/**
 * Archive images arrive in every aspect ratio: a 1940s photograph is portrait,
 * the 2010 banknote is landscape, a museum hall is nearly square. A fixed
 * frame with object-cover would zoom a wide banknote into a giant crop of the
 * face, so a clearly wider-than-tall image switches to object-contain (the
 * frame keeps its uniform size, the image is letterboxed on the card
 * background instead of being cut up).
 */
export function HeroImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  const adapt = useCallback((el: HTMLImageElement | null) => {
    if (!el || !el.complete || !el.naturalWidth) return;
    if (el.naturalWidth > el.naturalHeight) {
      el.classList.remove('object-cover', 'object-top');
      el.classList.add('object-contain');
    }
  }, []);

  if (failed) {
    const initials = alt.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('');
    return (
      <div className={`${className} flex items-center justify-center bg-theme-bg/70`} role="img" aria-label={alt}>
        <span className="font-serif text-4xl font-semibold text-theme-gold/80">{initials || '—'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={800}
      height={1000}
      loading="lazy"
      decoding="async"
      className={className}
      ref={adapt}
      onLoad={(e) => adapt(e.currentTarget)}
      onError={() => {
        setFailed(true);
      }}
    />
  );
}
