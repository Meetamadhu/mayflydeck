import { Check, ExternalLink } from 'lucide-react';
import { LIVE_DEMO_URL, demoLink } from '../config';
import {
  FEATURES,
  GTM_CHANNELS,
  PRICING_TIERS,
  ROADMAP_PHASES,
  TARGET_SEGMENTS,
} from '../data/launchVideoData';
import { MayflyLogo } from './MayflyLogo';
import { MockPreviewPage, PinMarker, PullRequestComment } from './MockPreviewPage';

interface FilmDeckSceneProps {
  chapterId: string;
  /** Seconds since this chapter started. Things light up as the narration names them. */
  t: number;
}

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
/** 0 before `at`, rising to 1 over the next 0.45 seconds. */
const since = (t: number, at: number) => ease((t - at) / 0.45);
const rise = (v: number) => ({ opacity: v, transform: `translateY(${(1 - v) * 12}px)` });

function SceneHeading({ label, title }: { label: string; title: string }) {
  return (
    <div className="mb-4 sm:mb-7">
      <span className="font-mono text-xs text-[#3DDBB0]">{label}</span>
      <h2 className="mt-1 font-display text-xl leading-tight font-bold text-[#E6EDF7] sm:text-3xl">{title}</h2>
    </div>
  );
}

const tile = (lit: boolean) =>
  `rounded-lg border transition-colors duration-300 ${
    lit ? 'border-[#3DDBB0] bg-[#16223B]' : 'border-white/10 bg-[#0F1A2E]/80'
  }`;

function Architecture({ t }: { t: number }) {
  const draw = (at: number, len: number) => ({
    strokeDasharray: len,
    strokeDashoffset: len * (1 - ease((t - at) / 0.9)),
  });
  return (
    <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-5 md:grid-cols-12 md:gap-8">
      <div className="md:col-span-5">
        <span className="font-mono text-xs text-[#F0C27A]">How it fits together</span>
        <h2 className="mt-2 font-display text-xl leading-tight font-bold text-[#E6EDF7] sm:text-4xl">
          One container for each pull request.
        </h2>
        <p className="mt-2 text-xs text-[#E6EDF7]/75 sm:mt-4 sm:text-sm" style={rise(since(t, 5))}>
          Branches never share a server, so they never overwrite each other.
        </p>
      </div>
      <div className="rounded-xl border border-white/15 bg-[#E6EDF7] p-4 sm:p-5 md:col-span-7">
        <svg viewBox="0 0 520 270" className="w-full" fill="none" aria-hidden="true">
          <rect x="10" y="92" width="136" height="86" rx="6" stroke="#0B1322" strokeWidth="2" style={draw(0, 444)} />
          <text x="28" y="130" fill="#0B1322" fontSize="14" fontFamily="IBM Plex Mono" fontWeight="600">GitHub</text>
          <text x="28" y="152" fill="#0B1322" fontSize="12" fontFamily="IBM Plex Mono" opacity="0.65">3 open PRs</text>
          {[
            { d: 'M146 115 C216 115, 206 45, 276 45', y: 12, pr: '412', fill: '#B3D4FF' },
            { d: 'M146 135 L276 135', y: 102, pr: '418', fill: '#3DDBB0' },
            { d: 'M146 155 C216 155, 206 225, 276 225', y: 192, pr: '421', fill: '#F6DCAE' },
          ].map((c, i) => (
            <g key={c.pr}>
              <path d={c.d} stroke="#0B1322" strokeWidth="2" style={draw(0.7 + i * 0.45, 170)} />
              <g style={{ opacity: since(t, 1.3 + i * 0.45) }}>
                <rect x="276" y={c.y} width="232" height="66" rx="6" fill={c.fill} stroke="#0B1322" strokeWidth="2" />
                <text x="294" y={c.y + 29} fill="#0B1322" fontSize="14" fontFamily="IBM Plex Mono" fontWeight="600">
                  Container PR #{c.pr}
                </text>
                <text x="294" y={c.y + 49} fill="#0B1322" fontSize="12" fontFamily="IBM Plex Mono">
                  /p/acme/web/{c.pr}
                </text>
              </g>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

function FeedbackScene({ t }: { t: number }) {
  const comment = 'White on light green is hard to read. Can this button be darker?';
  const typed = comment.slice(0, Math.round(comment.length * Math.min(1, Math.max(0, (t - 4.6) / 2))));
  const drop = since(t, 3.7);
  return (
    <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-4 md:grid-cols-2 md:gap-10">
      <div>
        <span className="font-mono text-xs text-[#3DDBB0]">Feedback</span>
        <h2 className="mt-1 font-display text-xl leading-tight font-bold text-[#E6EDF7] sm:mt-2 sm:text-4xl">
          Comments, pinned to the page.
        </h2>
        <div className="mt-6 hidden md:block" style={rise(since(t, 7))}>
          <PullRequestComment n={1} text={comment} />
          <p className="mt-2 text-xs text-[#E6EDF7]/60">Posted on the pull request, with the spot marked.</p>
        </div>
      </div>
      <div>
        <MockPreviewPage>
          {drop > 0 && (
            <div className="absolute inset-0" style={{ opacity: drop, transform: `translateY(${(1 - drop) * -28}px)` }}>
              <PinMarker n={1} x={62} y={93} />
            </div>
          )}
        </MockPreviewPage>
        <p
          className="mt-3 min-h-[3.25rem] rounded-md border border-[#3DDBB0]/50 bg-[#0B1322] px-3 py-2 text-xs leading-relaxed text-[#E6EDF7] sm:text-sm"
          style={{ opacity: since(t, 4.4) }}
        >
          {typed}
        </p>
      </div>
    </div>
  );
}

function WorkingTodayScene({ t }: { t: number }) {
  const spoken: Record<string, [number, number]> = {
    'Phone app': [3.7, 5.2],
    'Locked down': [5.3, 99],
  };
  return (
    <div className="mx-auto w-full max-w-5xl">
      <SceneHeading label="Working today" title="Built, and running on a test server in Mumbai." />
      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {FEATURES.map((f, i) => {
          const [from, to] = spoken[f.name] ?? [Infinity, 0];
          return (
            <div key={f.name} className={`${tile(t >= from && t < to)} p-2.5 sm:p-4`} style={rise(since(t, 0.3 + i * 0.28))}>
              <Check className="h-3.5 w-3.5 text-[#3DDBB0] sm:h-4 sm:w-4" />
              <p className="mt-1.5 font-display text-xs leading-snug font-semibold text-[#E6EDF7] sm:mt-3 sm:text-base">
                {f.name}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WhoItsFor({ t }: { t: number }) {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <SceneHeading label="Who it’s for" title="Teams that ship on GitHub pull requests." />
      <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3">
        {FILM_SEGMENTS.map(({ id, at }) => {
          const seg = TARGET_SEGMENTS.find((s) => s.id === id)!;
          const lit = t >= at;
          return (
            <div key={id} className={`${tile(lit)} p-3 sm:p-5`} style={{ opacity: 0.45 + 0.55 * since(t, at) }}>
              <span className="font-mono text-[10px] text-[#3DDBB0] sm:text-[11px]">{seg.category}</span>
              <p className="mt-1 font-display text-xs leading-snug font-semibold text-[#E6EDF7] sm:text-lg">{seg.name}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// In the order the narration names them.
const FILM_SEGMENTS = [
  { id: 'dev-shops', at: 2.5 },
  { id: 'agencies', at: 3.6 },
  { id: 'saas-startups', at: 5.9 },
  { id: 'qa', at: 7.8 },
  { id: 'devops', at: 8.5 },
  { id: 'enterprise', at: 9.5 },
];

const FITS = [
  { at: 2.9, title: 'Your own Dockerfile', detail: 'It builds what’s already in your repository, wherever you host production.' },
  { at: 5.0, title: 'Priced in rupees', detail: 'UPI, cards or net banking. The free plan needs no card.' },
  { at: 6.6, title: 'Comments that stick', detail: 'Reviewers pin a note on the preview and it lands on the pull request.' },
];

function WhereItFits({ t }: { t: number }) {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <SceneHeading label="Where Mayfly fits" title="Others do previews too. Here’s what’s different." />
      <div className="grid grid-cols-1 gap-2 sm:gap-3 md:grid-cols-3">
        {FITS.map((f, i) => (
          <div key={f.title} className={`${tile(t >= f.at)} p-3 sm:p-6`} style={{ opacity: 0.35 + 0.65 * since(t, f.at) }}>
            <span className="hidden font-mono text-[11px] text-[#F0C27A] sm:inline">0{i + 1}</span>
            <p className="font-display text-base font-bold text-[#E6EDF7] sm:mt-2 sm:text-xl">{f.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#E6EDF7]/75 sm:mt-2 sm:text-sm">{f.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Plans({ t }: { t: number }) {
  const at = [0.6, 3.7, 7.4];
  return (
    <div className="mx-auto w-full max-w-5xl">
      <SceneHeading label="Plans" title="Pay for the hours someone is looking." />
      <div className="grid grid-cols-1 gap-2 sm:gap-3 md:grid-cols-3">
        {PRICING_TIERS.map((tier, i) => (
          <div
            key={tier.id}
            className={`${tile(t >= at[i] && t < (at[i + 1] ?? 99))} flex items-center justify-between gap-3 p-3 md:block md:p-6`}
            style={{ opacity: 0.35 + 0.65 * since(t, at[i]) }}
          >
            <div>
              <p className="font-display text-base font-bold text-[#E6EDF7] sm:text-xl">{tier.name}</p>
              <p className="mt-0.5 text-[11px] text-[#E6EDF7]/70 sm:text-sm">{tier.audience}</p>
            </div>
            <p className="shrink-0 text-right md:mt-6 md:text-left">
              <span className="font-display text-2xl font-bold text-[#3DDBB0] sm:text-4xl">{tier.price}</span>
              <span className="block text-[11px] text-[#E6EDF7]/60 sm:text-xs">{tier.per}</span>
            </p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-[#E6EDF7]/55 sm:mt-4 sm:text-xs">Demo pricing for now: nothing is charged.</p>
    </div>
  );
}

function FindingCustomers({ t }: { t: number }) {
  // When each channel is named; the ones that aren't join at the end.
  const at = [1.9, 3.2, 4.9, 7.6, 7.6, 7.6, 6.9];
  return (
    <div className="mx-auto w-full max-w-5xl">
      <SceneHeading label="How we’ll find customers" title="Start where developers already are." />
      <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4">
        {GTM_CHANNELS.map((channel, i) => (
          <div key={channel} className={`${tile(t >= at[i])} p-2.5 sm:p-4`} style={{ opacity: 0.45 + 0.55 * since(t, at[i]) }}>
            <span className="hidden font-mono text-[11px] text-[#F0C27A] sm:inline">0{i + 1}</span>
            <p className="font-display text-xs leading-snug font-semibold text-[#E6EDF7] sm:text-base">{channel}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Roadmap({ t }: { t: number }) {
  const at = [0.5, 2.7, 5.9, 8.4];
  const reached = at.filter((a) => t >= a).length;
  return (
    <div className="mx-auto w-full max-w-5xl">
      <SceneHeading label="Roadmap" title="The core is built. Here’s what comes next." />
      <div className="relative mb-4 hidden h-1 rounded-full bg-white/12 lg:block">
        <div
          className="h-full rounded-full bg-[#3DDBB0] transition-all duration-500 ease-out"
          style={{ width: `${reached * 25}%` }}
        />
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
        {ROADMAP_PHASES.map((phase, i) => (
          <div key={phase.phase} className={`${tile(t >= at[i])} p-2.5 sm:p-5`} style={{ opacity: 0.4 + 0.6 * since(t, at[i]) }}>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#3DDBB0]">
              {phase.phase}
              {i === 0 && (
                <span className="inline-flex items-center gap-1 text-[#F0C27A]">
                  · Built <Check className="h-3 w-3" />
                </span>
              )}
            </span>
            <p className="mt-0.5 font-display text-sm leading-snug font-bold text-[#E6EDF7] sm:mt-1.5 sm:text-lg">{phase.title}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Closing({ t }: { t: number }) {
  const shown = since(t, 4.3);
  const link =
    'inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3DDBB0] sm:text-sm';
  return (
    <div className="flex flex-col items-center text-center">
      <MayflyLogo className="mb-6 h-16 w-16" tone="dark" />
      <h2 className="font-display text-3xl leading-tight font-bold tracking-tight text-[#E6EDF7] sm:text-5xl lg:text-6xl">
        Build. Preview. <span className="text-[#3DDBB0]">Sleep. Repeat.</span>
      </h2>
      <p className="mt-4 font-display text-lg font-medium text-[#F0C27A] sm:text-2xl">
        Preview smarter. Ship faster. Spend less.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5 sm:mt-8" style={{ ...rise(shown), visibility: shown > 0 ? 'visible' : 'hidden' }}>
        <a href={LIVE_DEMO_URL} target="_blank" rel="noopener noreferrer" className={`${link} bg-[#3DDBB0] text-[#0B1322] hover:bg-[#5FE6C2]`}>
          Open the live demo
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <a href={demoLink('/contact')} target="_blank" rel="noopener noreferrer" className={`${link} border border-white/20 text-[#E6EDF7] hover:border-[#3DDBB0]/60 hover:text-[#3DDBB0]`}>
          Contact us
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}

const SCENES: Record<string, (props: { t: number }) => React.JSX.Element> = {
  architecture: Architecture,
  feedback: FeedbackScene,
  'working-today': WorkingTodayScene,
  'who-its-for': WhoItsFor,
  'where-it-fits': WhereItFits,
  plans: Plans,
  'finding-customers': FindingCustomers,
  roadmap: Roadmap,
  closing: Closing,
};

/** The film's scenes for the deck sections below it: architecture, today's build, market, plans and roadmap. */
export function FilmDeckScene({ chapterId, t }: FilmDeckSceneProps) {
  const Scene = SCENES[chapterId];
  if (!Scene) return null;
  return (
    <div className="relative flex h-full flex-col justify-center p-4 sm:p-8 lg:p-12">
      <Scene t={t} />
    </div>
  );
}
