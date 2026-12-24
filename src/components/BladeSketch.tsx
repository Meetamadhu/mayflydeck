import { useId, type ReactNode } from 'react';
import type { KineticBlade } from '../data/launchVideoData';

const INK = '#0B1322';

/** A server box with a face: awake or asleep. */
function Box({ awake }: { awake: boolean }) {
  return (
    <g>
      <path d="M142 66 L156 54 H232 L218 66 Z" fill={awake ? '#8FEBD2' : '#FBEBCB'} />
      <path d="M218 66 L232 54 V112 L218 124 Z" fill={awake ? '#2DB893' : '#E3B870'} />
      <rect x="142" y="66" width="76" height="58" fill={awake ? '#3DDBB0' : '#F6DCAE'} />
      {awake ? (
        <>
          <circle cx="166" cy="90" r="4" fill={INK} />
          <circle cx="194" cy="90" r="4" fill={INK} />
          <path d="M170 104 Q180 113 190 104" />
        </>
      ) : (
        <>
          <path d="M159 91 Q165 96 171 91 M189 91 Q195 96 201 91" />
          <path d="M175 106 H186" />
        </>
      )}
    </g>
  );
}

interface Drawing {
  /** Sits in the middle and carries the idea on its own, for the small closed cards. */
  main: ReactNode;
  /** Either side of it, on open cards only. */
  sides: ReactNode;
  labels: { x: number; y: number; text: string; big?: boolean }[];
}

const CONTAINERS = [
  { y: 20, fill: '#B3D4FF', pr: '412' },
  { y: 61, fill: '#3DDBB0', pr: '418' },
  { y: 102, fill: '#F6DCAE', pr: '421' },
];

// Drawn on a 360 x 150 sheet.
const DRAWINGS: Record<KineticBlade['sketchType'], Drawing> = {
  branch: {
    main: CONTAINERS.map((c) => (
      <g key={c.pr}>
        <rect x="138" y={c.y} width="84" height="28" rx="2" fill={c.fill} />
        <path
          d={[152, 166, 180, 194, 208].map((x) => `M${x} ${c.y + 5} V${c.y + 23}`).join(' ')}
          strokeWidth="1.3"
        />
      </g>
    )),
    sides: (
      <>
        <rect x="16" y="52" width="66" height="46" rx="5" fill="#fff" />
        <path d="M82 66 C112 66 104 34 138 34 M82 75 H138 M82 84 C112 84 104 116 138 116" />
        {CONTAINERS.map((c) => (
          <path key={c.pr} d={`M238 ${c.y + 14} l6 6 l11 -13`} stroke="#15936F" strokeWidth="2.6" />
        ))}
      </>
    ),
    labels: [
      { x: 32, y: 72, text: 'your' },
      { x: 32, y: 87, text: 'repo' },
      ...CONTAINERS.map((c) => ({ x: 266, y: c.y + 18, text: `PR #${c.pr}` })),
    ],
  },
  container: {
    main: (
      <>
        <rect x="130" y="24" width="100" height="100" rx="6" fill="#fff" />
        <path d="M130 46 H230" />
        <circle cx="139" cy="35" r="2" fill={INK} />
        <circle cx="147" cy="35" r="2" fill={INK} />
        <rect x="156" y="29" width="66" height="12" rx="6" fill="#B3D4FF" />
        <rect x="140" y="55" width="80" height="24" fill="#3DDBB0" />
        <path d="M140 89 H204 M140 98 H188" />
        <rect x="140" y="106" width="32" height="10" rx="3" fill="#F6DCAE" />
      </>
    ),
    sides: (
      <>
        <path d="M14 38 H98 V84 H48 L36 97 V84 H14 Z" fill="#fff" />
        <path d="M101 62 C109 58 115 60 123 66 M116 58 L124 67 L112 69" />
        <path d="M236 58 L284 40 M236 75 H284 M236 92 L284 111" strokeDasharray="4 4" />
        {[38, 75, 112].map((y, i) => (
          <g key={y}>
            <circle cx="303" cy={y - 6} r="7" fill={['#F6DCAE', '#B3D4FF', '#8FEBD2'][i]} />
            <path d={`M290 ${y + 14} C291 ${y - 1} 315 ${y - 1} 316 ${y + 14}`} />
          </g>
        ))}
      </>
    ),
    labels: [
      { x: 24, y: 58, text: 'Preview' },
      { x: 24, y: 73, text: 'is ready' },
    ],
  },
  sleep: {
    main: (
      <>
        <Box awake={false} />
        <path d="M150 22 A15 15 0 1 0 168 40 A12 12 0 0 1 150 22 Z" fill="#F6DCAE" />
        <path d="M186 44 H196 L186 54 H196 M202 26 H215 L202 39 H215" />
      </>
    ),
    sides: (
      <>
        <path d="M12 60 L24 60 L30 40 L40 84 L49 50 L56 66 L64 60 C78 60 80 112 94 112 H132" />
        <path d="M242 90 H260" strokeDasharray="3 4" />
      </>
    ),
    labels: [
      { x: 14, y: 134, text: 'visits stop' },
      { x: 268, y: 80, text: '₹0', big: true },
      { x: 268, y: 99, text: 'while it' },
      { x: 268, y: 114, text: 'sleeps' },
    ],
  },
  wake: {
    main: (
      <>
        <circle cx="184" cy="30" r="9" fill="#F0C27A" />
        <path d="M184 14 V9 M168 30 H162 M200 30 H206 M172 18 L168 14 M196 18 L200 14" />
        <Box awake />
      </>
    ),
    sides: (
      <>
        <rect x="10" y="50" width="88" height="26" rx="13" fill="#B3D4FF" />
        <path d="M80 72 L80 100 L87 93 L93 106 L99 103 L93 91 L103 90 Z" fill="#fff" />
        <path d="M104 60 C115 55 123 62 134 76 M123 73 L135 77 L135 64" />
        <path d="M240 112 H254 C266 112 266 60 280 60 L288 60 L294 40 L304 84 L313 50 L320 66 L328 60 H344" />
      </>
    ),
    labels: [
      { x: 20, y: 67, text: 'open link' },
      { x: 246, y: 134, text: 'back in seconds' },
    ],
  },
  cleanup: {
    main: (
      <>
        <path d="M222 20 L186 82" strokeWidth="4" />
        <path d="M172 76 L200 92 L190 122 C176 124 158 116 146 104 Z" fill="#F6DCAE" />
        <path d="M176 86 L160 111 M185 91 L174 118" strokeWidth="1.4" />
        <path d="M142 116 C136 112 130 116 132 122 M150 126 C144 124 138 128 140 133" />
        <path d="M132 92 l4 -4 M126 104 h-4" />
        <path d="M212 92 V104 M206 98 H218 M226 70 V80 M221 75 H231" stroke="#15936F" />
      </>
    ),
    sides: (
      <>
        <circle cx="34" cy="36" r="8" fill="#B3D4FF" />
        <circle cx="34" cy="96" r="8" fill="#B3D4FF" />
        <circle cx="80" cy="72" r="8" fill="#3DDBB0" />
        <path d="M34 44 V88 M36 45 C40 62 54 71 72 72" />
        <rect x="254" y="42" width="92" height="58" rx="4" strokeDasharray="6 5" />
      </>
    ),
    labels: [
      { x: 16, y: 134, text: 'PR closed' },
      { x: 270, y: 68, text: 'nothing' },
      { x: 270, y: 84, text: 'left over' },
    ],
  },
};

interface BladeSketchProps {
  type: KineticBlade['sketchType'];
  /** Show only the middle of the drawing, for narrow cards. */
  compact?: boolean;
  className?: string;
}

/** Pen-on-paper drawing for one of the five things Mayfly does. */
export function BladeSketch({ type, compact = false, className = '' }: BladeSketchProps) {
  const wobble = useId();
  const { main, sides, labels } = DRAWINGS[type];
  return (
    <div
      className={`overflow-hidden rounded-lg border border-white/10 bg-[#F5FAF7] ${className}`}
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(11,19,34,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,19,34,0.05) 1px, transparent 1px)',
        backgroundSize: '18px 18px',
      }}
    >
      <svg viewBox={compact ? '118 4 124 136' : '0 0 360 150'} className="h-full w-full" aria-hidden="true">
        <filter id={wobble} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="2.6" />
        </filter>
        <g
          filter={`url(#${wobble})`}
          fill="none"
          stroke={INK}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {!compact && sides}
          {main}
        </g>
        {/* Lettering stays outside the wobble so it reads cleanly. */}
        {!compact &&
          labels.map((l) => (
            <text
              key={l.text}
              x={l.x}
              y={l.y}
              fill={INK}
              fontFamily="IBM Plex Mono"
              fontSize={l.big ? 20 : 11.5}
              fontWeight={l.big ? 600 : 500}
            >
              {l.text}
            </text>
          ))}
      </svg>
    </div>
  );
}
