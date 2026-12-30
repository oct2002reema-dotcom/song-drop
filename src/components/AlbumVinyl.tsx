import React, { useState } from 'react';
import { Disc3 } from 'lucide-react';
import type { VinylTheme } from '../types';

interface AlbumVinylProps {
  coverImage: string;
  coverGradient: string;
  coverCropScale?: boolean;
  label: string;
  theme?: VinylTheme;
  isPlaying?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const AlbumVinyl: React.FC<AlbumVinylProps> = ({
  coverImage,
  coverGradient,
  coverCropScale = false,
  label,
  theme = 'classic',
  isPlaying = false,
  size = 'md',
}) => {
  const [imgError, setImgError] = useState(false);

  const dims =
    size === 'sm'
      ? { wrap: 'w-12 h-12', art: 'w-10 h-10', disc: 'w-7 h-7 -left-1.5', dot: 'w-2 h-2' }
      : size === 'lg'
        ? { wrap: 'w-16 h-16', art: 'w-14 h-14', disc: 'w-11 h-11 -left-2.5', dot: 'w-3 h-3' }
        : { wrap: 'w-14 h-14', art: 'w-12 h-12', disc: 'w-9 h-9 -left-1.5', dot: 'w-2.5 h-2.5' };

  const discClasses =
    theme === 'transparent'
      ? 'bg-white/10 backdrop-blur-md border border-white/35'
      : theme === 'retro'
        ? 'bg-gradient-to-tr from-stone-900 via-amber-950/80 to-zinc-800 border border-amber-200/35'
        : 'bg-surface border border-white/25';

  const centerDotClasses =
    theme === 'transparent'
      ? 'bg-white/80'
      : theme === 'retro'
        ? 'bg-amber-200/90'
        : 'bg-tertiary';

  return (
    <div className={`relative ${dims.wrap} shrink-0 flex items-center justify-end`}>
      {/* Peeking Spinning Vinyl Disc */}
      <div
        aria-hidden="true"
        className={`${isPlaying ? 'vinyl-spin-fast' : 'vinyl-spin'} absolute ${dims.disc} rounded-full ${discClasses} flex items-center justify-center pointer-events-none shadow-inner`}
      >
        <div className="absolute inset-1 rounded-full border border-white/10" />
        <div className={`${dims.dot} rounded-full ${centerDotClasses} ring-2 ring-black/40`} />
      </div>

      {/* Album Cover Artwork with zero-broken-image CSS fallback */}
      <div
        className={`relative z-10 ${dims.art} rounded-lg bg-gradient-to-br ${coverGradient} border border-white/15 overflow-hidden flex items-center justify-center shadow-sm`}
      >
        {!imgError && coverImage ? (
          <img
            src={coverImage}
            alt={label}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover ${coverCropScale ? 'scale-[1.15]' : ''}`}
          />
        ) : (
          <Disc3 className="w-5 h-5 text-on-surface/80" aria-hidden="true" />
        )}
      </div>
    </div>
  );
};
