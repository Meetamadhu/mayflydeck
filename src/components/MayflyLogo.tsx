interface MayflyLogoProps {
  className?: string;
  animateStrokes?: boolean;
  tone?: 'dark' | 'light';
}

export function MayflyLogo({
  className = 'h-12 w-12',
  animateStrokes = false,
  tone = 'dark',
}: MayflyLogoProps) {
  const strokePrimary = tone === 'dark' ? '#F6F5F1' : '#111214';
  const accentStroke = '#B8F25A';
  const secondaryStroke = '#C4B5FD';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Mayfly geometric emblem"
    >
      {/* Outer upper wings */}
      <path
        d="M32 30C27 16 14 10 6 14C8 24 17 31 32 30Z"
        stroke={accentStroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animateStrokes ? 'mayfly-draw-path' : ''}
      />
      <path
        d="M32 30C37 16 50 10 58 14C56 24 47 31 32 30Z"
        stroke={accentStroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animateStrokes ? 'mayfly-draw-path' : ''}
      />
      {/* Lower ephemeral secondary wings */}
      <path
        d="M32 34C24 34 15 39 14 46C22 46 28 41 32 34Z"
        stroke={secondaryStroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animateStrokes ? 'mayfly-draw-path' : ''}
      />
      <path
        d="M32 34C40 34 49 39 50 46C42 46 36 41 32 34Z"
        stroke={secondaryStroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animateStrokes ? 'mayfly-draw-path' : ''}
      />
      {/* Central axis & ephemeral tail filaments */}
      <path
        d="M32 18V48M32 48L26 57M32 48L38 57"
        stroke={strokePrimary}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animateStrokes ? 'mayfly-draw-path' : ''}
      />
      <circle
        cx="32"
        cy="31"
        r="3.2"
        fill={accentStroke}
        stroke={strokePrimary}
        strokeWidth="1.5"
      />
    </svg>
  );
}
