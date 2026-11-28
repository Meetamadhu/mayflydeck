import { useLayoutEffect, useRef } from 'react';

interface MayflyLogoProps {
  className?: string;
  animate?: boolean;
  animateStrokes?: boolean;
  tone?: 'dark' | 'light';
}

export function MayflyLogo({
  className = 'h-12 w-12',
  animate = true,
  animateStrokes,
  tone = 'dark',
}: MayflyLogoProps) {
  const shouldAnimate = animateStrokes ?? animate;
  const ink = tone === 'dark' ? '#F6F5F1' : '#0c1a16';
  const mint = '#3cc79c';
  const frameRef = useRef<SVGPathElement>(null);
  const letterRef = useRef<SVGPathElement>(null);

  useLayoutEffect(() => {
    if (!shouldAnimate) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    [frameRef.current, letterRef.current].forEach((path) => {
      if (!path) return;
      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = `${len}`;
    });
  }, [shouldAnimate]);

  return (
    <svg
      viewBox="84 64 364 364"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`mayfly-logo overflow-visible ${shouldAnimate ? 'mayfly-logo--live' : ''} ${className}`}
      aria-label="Mayfly"
    >
      <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        <path
          ref={frameRef}
          d="M305 103 H207 A100 100 0 0 0 107 203 V310 A100 100 0 0 0 207 410 H313 A100 100 0 0 0 413 310 V205"
          strokeWidth="34"
          className="mayfly-logo__stroke mayfly-logo__stroke--frame"
        />
        <path
          ref={letterRef}
          d="M178 218 V296 M178 257 A40 40 0 0 1 258 257 V296 M258 257 A40 40 0 0 1 338 257 V296"
          strokeWidth="40"
          className="mayfly-logo__stroke mayfly-logo__stroke--letter"
        />
      </g>
      <g fill={mint} className="mayfly-logo__trail">
        <circle className="mayfly-logo__spark" cx="347.5" cy="164" r="25" />
        <circle className="mayfly-logo__spark" cx="385" cy="130" r="14.5" />
        <circle className="mayfly-logo__spark" cx="414" cy="104.5" r="11" />
        <circle className="mayfly-logo__spark" cx="437.5" cy="85" r="7.5" />
      </g>
    </svg>
  );
}
