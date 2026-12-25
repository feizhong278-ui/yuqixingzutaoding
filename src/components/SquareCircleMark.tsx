interface SquareCircleMarkProps {
  className?: string;
  size?: number;
  strokeWidth?: number;
}

/** Original square-circle construction, a geometric echo of the jade cong. */
export function SquareCircleMark({ className = '', size = 32, strokeWidth = 1.15 }: SquareCircleMarkProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="8" y="8" width="48" height="48" stroke="currentColor" strokeWidth={strokeWidth} />
      <rect x="17" y="17" width="30" height="30" stroke="currentColor" strokeWidth={strokeWidth} opacity="0.42" />
      <circle cx="32" cy="32" r="15.5" stroke="currentColor" strokeWidth={strokeWidth} />
      <circle cx="32" cy="32" r="5.5" stroke="currentColor" strokeWidth={strokeWidth} opacity="0.55" />
      <path d="M8 25h9M8 39h9M47 25h9M47 39h9" stroke="currentColor" strokeWidth={strokeWidth} opacity="0.5" />
      <path d="M32 8v5M32 51v5" stroke="currentColor" strokeWidth={strokeWidth} opacity="0.5" />
    </svg>
  );
}
