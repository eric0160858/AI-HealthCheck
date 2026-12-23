interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-10 h-10' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} shrink-0 rounded-[12px]`}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="12" fill="#115237" />
      <path
        d="M24 9L36 13.8V23.4C36 31.1 30.8 37.5 24 39.8C17.2 37.5 12 31.1 12 23.4V13.8L24 9Z"
        fill="#FFF8F0"
      />
      <path
        d="M24 13L32.5 16.4V23.3C32.5 29 28.7 33.9 24 35.8C19.3 33.9 15.5 29 15.5 23.3V16.4L24 13Z"
        fill="#C5ECCF"
      />
      <path
        d="M24 18.5V29.5M18.5 24H29.5"
        stroke="#115237"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="31.5" cy="17.5" r="2.2" fill="#115237" />
    </svg>
  );
}
