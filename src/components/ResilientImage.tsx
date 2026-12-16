import React, { useState } from 'react';
import { PetArtwork } from './PetArtwork';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
  fallbackBgClass?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackIcon = 'pets',
  fallbackLabel,
  fallbackBgClass = 'bg-piggy-pink-soft text-on-primary-container',
}) => {
  const [failed, setFailed] = useState(false);

  if (src.startsWith('svg:')) {
    return <PetArtwork variant={src} alt={alt} className={className} />;
  }

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${className} ${fallbackBgClass} flex flex-col items-center justify-center gap-1 select-none`}
      >
        <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
          {fallbackIcon}
        </span>
        {fallbackLabel && (
          <span className="font-headline text-label-sm text-center px-2 truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
