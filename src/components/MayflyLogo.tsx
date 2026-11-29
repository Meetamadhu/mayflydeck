interface MayflyLogoProps {
  className?: string;
  /** Kept for existing callers; the mark is drawn the same either way. */
  animateStrokes?: boolean;
  tone?: 'dark' | 'light';
}

/**
 * The Mayfly logo, the same drawing as the Mayfly app (src/components/admin-header.tsx and public/icons there):
 * an open window with an "m" inside and a trail of mint dots leaving through the gap.
 * `tone="dark"` is for dark backgrounds (light ink), `tone="light"` for light backgrounds (navy ink).
 */
export function MayflyLogo({ className = 'h-12 w-12', tone = 'dark' }: MayflyLogoProps) {
  const ink = tone === 'dark' ? '#E6EFEA' : '#0B1322';
  return (
    <svg
      viewBox="84 64 364 364"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Mayfly"
    >
      <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M305 103 H207 A100 100 0 0 0 107 203 V310 A100 100 0 0 0 207 410 H313 A100 100 0 0 0 413 310 V205"
          strokeWidth="34"
        />
        <path
          d="M178 218 V296 M178 257 A40 40 0 0 1 258 257 V296 M258 257 A40 40 0 0 1 338 257 V296"
          strokeWidth="40"
        />
      </g>
      <g fill="#3DDBB0">
        <circle cx="347.5" cy="164" r="25" />
        <circle cx="385" cy="130" r="14.5" />
        <circle cx="414" cy="104.5" r="11" />
        <circle cx="437.5" cy="85" r="7.5" />
      </g>
    </svg>
  );
}
