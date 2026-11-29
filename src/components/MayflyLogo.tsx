interface MayflyLogoProps {
  className?: string;
  /** Kept for existing callers; the mark is drawn the same either way. */
  animateStrokes?: boolean;
  tone?: 'dark' | 'light';
  /**
   * How far the logo has drawn itself, 0 to 1 (leave out for the finished logo): the window draws first, then the
   * "m", then the dots pop out one after another through the gap.
   */
  draw?: number;
  /** Seconds of a running clock: once drawn, a soft wave runs along the dots, big dot to small. */
  pulse?: number;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
/** 0 to 1 over the slice [from, to] of the drawing, eased out. */
const phase = (d: number, from: number, to: number) => {
  const t = clamp01((d - from) / (to - from));
  return 1 - Math.pow(1 - t, 3);
};
const DOTS = [
  { cx: 347.5, cy: 164, r: 25 },
  { cx: 385, cy: 130, r: 14.5 },
  { cx: 414, cy: 104.5, r: 11 },
  { cx: 437.5, cy: 85, r: 7.5 },
];

/**
 * The Mayfly logo, the same drawing as the Mayfly app (src/components/admin-header.tsx and public/icons there):
 * an open window with an "m" inside and a trail of mint dots leaving through the gap.
 * `tone="dark"` is for dark backgrounds (light ink), `tone="light"` for light backgrounds (navy ink).
 */
export function MayflyLogo({ className = 'h-12 w-12', tone = 'dark', draw, pulse }: MayflyLogoProps) {
  const ink = tone === 'dark' ? '#E6EFEA' : '#0B1322';
  const d = draw === undefined ? 1 : clamp01(draw);
  const windowDrawn = phase(d, 0, 0.5);
  const mDrawn = phase(d, 0.3, 0.72);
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
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - windowDrawn}
          opacity={windowDrawn > 0 ? 1 : 0}
        />
        <path
          d="M178 218 V296 M178 257 A40 40 0 0 1 258 257 V296 M258 257 A40 40 0 0 1 338 257 V296"
          strokeWidth="40"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - mDrawn}
          opacity={mDrawn > 0 ? 1 : 0}
        />
      </g>
      <g fill="#3DDBB0">
        {DOTS.map((dot, i) => {
          const shown = phase(d, 0.62 + i * 0.08, 0.8 + i * 0.08);
          // Each dot grows from the centre of the window's gap side, so they appear to fly out of it.
          const dx = (dot.cx - 330) * (1 - shown);
          const dy = (dot.cy - 180) * (1 - shown);
          // After the dot has landed, a wave travels outward along the trail.
          const wave =
            pulse === undefined || shown < 1 ? 0 : Math.max(0, Math.sin(pulse * 3.2 - i * 0.9));
          return (
            <circle
              key={dot.cx}
              cx={dot.cx - dx}
              cy={dot.cy - dy}
              r={dot.r * shown * (1 + 0.28 * wave)}
              opacity={shown}
            />
          );
        })}
      </g>
    </svg>
  );
}
