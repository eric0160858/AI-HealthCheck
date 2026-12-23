import { SafeImage } from './SafeImage';

interface PillPreviewProps {
  imageUrl?: string;
  appearanceText: string;
  pillColorHex: string;
  pillShape: 'round' | 'oval' | 'octagon' | 'capsule';
  alt: string;
}

export function PillPreview({
  imageUrl,
  appearanceText,
  pillColorHex,
  pillShape,
  alt,
}: PillPreviewProps) {
  return (
    <div className="rounded-[16px] overflow-hidden border border-light-outline-variant bg-light-surface-container-low flex flex-col">
      {imageUrl ? (
        <SafeImage
          src={imageUrl}
          alt={alt}
          className="w-full h-48 sm:h-56 object-cover"
          fallbackLabel={appearanceText}
        />
      ) : (
        <div className="w-full h-44 bg-gradient-to-br from-[#FBF3E4] via-[#F2EDE1] to-[#E2ECE4] flex items-center justify-center relative px-6">
          <div className="flex flex-col items-center gap-3">
            <svg viewBox="0 0 180 90" className="w-44 h-24 drop-shadow-md" aria-hidden="true">
              {pillShape === 'octagon' && (
                <polygon
                  points="68,12 112,12 134,34 134,56 112,78 68,78 46,56 46,34"
                  fill={pillColorHex || '#F7F7F2'}
                  stroke="#C9C5BA"
                  strokeWidth="2.5"
                />
              )}
              {pillShape === 'round' && (
                <g>
                  <circle
                    cx="90"
                    cy="45"
                    r="34"
                    fill={pillColorHex || '#F7F7F2'}
                    stroke="#C9C5BA"
                    strokeWidth="2.5"
                  />
                  <line x1="60" y1="45" x2="120" y2="45" stroke="#D5D0C5" strokeWidth="2" />
                </g>
              )}
              {pillShape === 'oval' && (
                <g>
                  <rect
                    x="32"
                    y="20"
                    width="116"
                    height="50"
                    rx="25"
                    fill={pillColorHex || '#F7F7F2'}
                    stroke="#C9C5BA"
                    strokeWidth="2.5"
                  />
                  <line x1="90" y1="24" x2="90" y2="66" stroke="#D5D0C5" strokeWidth="2" />
                </g>
              )}
              {pillShape === 'capsule' && (
                <g>
                  <rect
                    x="28"
                    y="22"
                    width="124"
                    height="46"
                    rx="23"
                    fill={pillColorHex || '#C5ECCF'}
                    stroke="#8BA595"
                    strokeWidth="2.5"
                  />
                  <rect
                    x="90"
                    y="22"
                    width="62"
                    height="46"
                    rx="23"
                    fill="#FBFBF8"
                    stroke="#C9C5BA"
                    strokeWidth="2.5"
                  />
                </g>
              )}
            </svg>
            <div className="flex items-center gap-3 text-[12px] text-light-on-surface-variant font-mono tabular-nums">
              <span>示意圖僅供外觀核對</span>
              <span aria-hidden="true">·</span>
              <span>實際請對照藥袋</span>
            </div>
          </div>
        </div>
      )}
      <div className="px-4 py-2.5 flex items-center justify-between gap-2 bg-light-surface-container-low">
        <span className="text-[14px] leading-[20px] font-semibold text-light-on-surface">
          藥品外觀對照：{appearanceText}
        </span>
        <span className="text-[13px] leading-[18px] font-medium text-light-primary shrink-0">
          請核對藥顆形狀
        </span>
      </div>
    </div>
  );
}
