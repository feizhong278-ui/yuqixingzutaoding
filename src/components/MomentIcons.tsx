interface IconProps {
  className?: string;
  size?: number;
}

const shared = {
  fill: 'none' as const,
  stroke: 'currentColor',
  strokeWidth: 1.15,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

/** Original line icons for the three ways of keeping a moment. */
export function PenNibIcon({ className = '', size = 38 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" {...shared}>
      <path d="M29.8 8.8C22 14.7 15.6 21 10.4 28.6" />
      <path d="M10.4 28.6L15.1 26.7L29.8 8.8" />
      <path d="M9.9 29L15.5 26.4L19.7 22.4" opacity="0.6" />
      <circle cx="22.4" cy="17.2" r="1.35" />
      <path d="M29.9 8.8L31.1 7.6" />
    </svg>
  );
}

export function PhotoFrameIcon({ className = '', size = 38 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" {...shared}>
      <rect x="6.5" y="8.5" width="27" height="23" />
      <rect x="10" y="12" width="20" height="16" opacity="0.35" />
      <circle cx="24" cy="17" r="2.25" />
      <path d="M11.2 26.2L17 20.4L21.4 24.6L24.6 21.6L29 26.2" />
      <path d="M12 32.5H28" opacity="0.4" />
    </svg>
  );
}

export function VideoFrameIcon({ className = '', size = 38 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" {...shared}>
      <rect x="6" y="9" width="28" height="22" />
      <path d="M6 14H34M6 26H34" opacity="0.38" />
      <path d="M11 9V13M16 9V13M21 9V13M26 9V13M11 27V31M16 27V31M21 27V31M26 27V31" opacity="0.32" />
      <path d="M17.4 15.8L24.4 20L17.4 24.2V15.8Z" />
    </svg>
  );
}

/** A small "letter" seal used on memory cards that have a time letter. */
export function LetterSeal({ className = '' }: { className?: string }) {
  return (
    <span className={`letter-seal ${className}`.trim()} aria-hidden="true">
      笺
    </span>
  );
}
