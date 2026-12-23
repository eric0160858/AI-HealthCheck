import { useState } from 'react';
import { ASSETS } from '../data/healthData';
import { SafeImage } from './SafeImage';

interface CompanionBannerProps {
  tips: string[];
  label?: string;
}

export function CompanionBanner({
  tips,
  label = '健康小幫手（點我換提醒）',
}: CompanionBannerProps) {
  const [index, setIndex] = useState(0);
  const [fading, setFading] = useState(false);

  const handleCycle = () => {
    setFading(true);
    window.setTimeout(() => {
      setIndex((prev) => (prev + 1) % tips.length);
      setFading(false);
    }, 120);
  };

  return (
    <button
      type="button"
      onClick={handleCycle}
      className="w-full text-left rounded-[20px] bg-light-secondary-container border border-light-outline-variant p-4 flex items-center gap-4 hover:bg-light-surface-variant active:scale-[0.99] transition-[transform,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary cursor-pointer"
    >
      <SafeImage
        src={ASSETS.mascot}
        alt="Q版健康小幫手"
        className="w-14 h-14 rounded-[14px] object-cover border border-light-outline-variant shrink-0 bg-light-surface"
        fallbackLabel="小幫手"
      />
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <span className="text-[13px] leading-[18px] font-semibold text-light-primary">
          {label}
        </span>
        <p
          className={`text-[16px] leading-[24px] text-light-on-secondary-container transition-opacity duration-150 ${
            fading ? 'opacity-30' : 'opacity-100'
          }`}
        >
          {tips[index]}
        </p>
      </div>
    </button>
  );
}
