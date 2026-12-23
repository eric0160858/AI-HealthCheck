import { useState } from 'react';
import { Leaf } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${className} flex flex-col items-center justify-center bg-gradient-to-br from-light-surface-container to-light-secondary-container text-light-primary gap-1.5`}
        role="img"
        aria-label={alt}
      >
        <Leaf className="w-7 h-7 opacity-75" aria-hidden="true" />
        {fallbackLabel && (
          <span className="text-[12px] font-medium text-light-on-secondary-container">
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
}
