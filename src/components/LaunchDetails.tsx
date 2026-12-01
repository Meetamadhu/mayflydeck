import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp, Check, Compass, Play, Scale, TrendingUp, Users } from 'lucide-react';
import {
  PRICING_TIERS,
  ROADMAP_PHASES,
  TARGET_SEGMENTS,
} from '../data/launchVideoData';
import { MayflyLogo } from './MayflyLogo';
import { AmbientGlow } from './AmbientGlow';

gsap.registerPlugin(ScrollTrigger);

interface LaunchDetailsProps {
  onReplayVideo: () => void;
}

// Example used in the cost section: Standard preview size, 30-day month.
const STANDARD_RATE_INR = 3;
const EXAMPLE_PREVIEWS = 10;
const HOURS_PER_MONTH = 720;
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

// Checked against each company's own docs and pricing pages (Dec 2026).
const ALTERNATIVES = [
  {
    name: 'Vercel',
    detail: 'Makes a preview for every pull request, for projects hosted on Vercel.',
  },
  {
    name: 'Render',
    detail:
      'Previews need a Pro workspace or higher, and every service has to be described in a render.yaml Blueprint.',
  },
  {
    name: 'Northflank',
    detail:
      'Full-stack previews that shut down when idle. Billed per second in US dollars; the free Sandbox needs a payment method.',
  },
];

export function LaunchDetails({ onReplayVideo }: LaunchDetailsProps) {
  const detailsRef = useRef<HTMLDivElement>(null);

  const [activeUsagePct, setActiveUsagePct] = useState(20);
  const [selectedSegmentId, setSelectedSegmentId] = useState(TARGET_SEGMENTS[0].id);
  const [activePhaseIdx, setActivePhaseIdx] = useState(0);
  const traditionalMonthly = EXAMPLE_PREVIEWS * HOURS_PER_MONTH * STANDARD_RATE_INR;
  const mayflyMonthly = Math.round(traditionalMonthly * (activeUsagePct / 100));
  const savingsPct = Math.round(((traditionalMonthly - mayflyMonthly) / traditionalMonthly) * 100);

  const selectedSegment =
    TARGET_SEGMENTS.find((s) => s.id === selectedSegmentId) ?? TARGET_SEGMENTS[0];
  const activePhase = ROADMAP_PHASES[activePhaseIdx];

  useEffect(() => {
    const container = detailsRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;
    const scroller = document.getElementById('main-content') ?? undefined;

    // Headings and supporting blocks slide in once. Prices and cost figures are
    // left static so they are never caught half-faded.
    const ctx = gsap.context(() => {
      const revealGroup = (selector: string, triggerSelector: string, stagger = 0.08, yOffset = 22) => {
        const targets = gsap.utils.toArray<HTMLElement>(selector, container);
        if (targets.length === 0) return;
        gsap.from(targets, {
          y: yOffset,
          opacity: 0,
          duration: 0.5,
          stagger,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { scroller, trigger: triggerSelector, start: 'top 88%', once: true },
        });
      };

      revealGroup('.ld-econ-head', '#economics', 0.08, 18);
      revealGroup('.ld-market-reveal', '#target-market', 0.09, 22);
      revealGroup('.ld-biz-head', '#roadmap', 0.08, 18);
      revealGroup('.ld-gtm-reveal', '.ld-gtm-reveal', 0.06, 20);
      revealGroup('.ld-roadmap-reveal', '#product-roadmap', 0.08, 20);
      revealGroup('.ld-footer-reveal', '.ld-footer-reveal', 0.08, 18);
    }, container);

    ScrollTrigger.refresh();

    return () => {
      const hoverLayers = container.querySelectorAll('.ld-card-bg, .ld-card-content, .ld-card-sheen');
      if (hoverLayers.length > 0) gsap.killTweensOf(hoverLayers);
      ctx.revert();
    };
  }, []);

  const animateCardHover = (card: HTMLElement, isHovering: boolean) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bg = card.querySelector<HTMLElement>('.ld-card-bg');
    const content = card.querySelector<HTMLElement>('.ld-card-content');
    const sheen = card.querySelector<HTMLElement>('.ld-card-sheen');
    if (!bg || !content) return;

    const isSubtle = card.dataset.hoverScale === 'subtle';
    const targetScale = isHovering ? (isSubtle ? 1.014 : 1.024) : 1;

    gsap.to(bg, {
      scale: targetScale,
      duration: isHovering ? 0.26 : 0.34,
      ease: 'power3.out',
      overwrite: 'auto',
    });

    gsap.to(content, {
      y: isHovering ? -3 : 0,
      duration: isHovering ? 0.24 : 0.3,
      ease: 'power3.out',
      overwrite: 'auto',
    });

    if (sheen) {
      gsap.to(sheen, {
        opacity: isHovering ? 1 : 0,
        duration: isHovering ? 0.22 : 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  };

  const handleCardEnter = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return;
    animateCardHover(e.currentTarget, true);
  };

  const handleCardLeave = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return;
    animateCardHover(e.currentTarget, false);
  };

  return (
    <div ref={detailsRef}>
      {/* ================================================================= */}
      {/* ECONOMICS & MARKET (OFF-WHITE LIGHT)                              */}
      {/* ================================================================= */}
      <section
        id="economics"
        data-section-id="economics"
        className="relative snap-start border-t border-black/10 bg-[#E6EDF7] py-20 text-[#0B1322] lg:py-28"
      >
        <AmbientGlow variant="economics" />
        <div className="relative z-10 mx-auto max-w-[1360px] px-6 lg:px-10">
          <p className="ld-econ-head font-mono text-xs tracking-wide text-[#0B1322]/60">
            What it costs
          </p>
          <h2 className="ld-econ-head mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Stop paying 24/7 compute for previews active a few hours a day.
          </h2>

          <div id="economics-area">

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div
              data-hover-scale="subtle"
              onPointerEnter={handleCardEnter}
              onPointerLeave={handleCardLeave}
              className="ld-econ-card relative rounded-xl p-8 text-[#E6EDF7] lg:col-span-5"
            >
              <div
                aria-hidden="true"
                className="ld-card-bg pointer-events-none absolute inset-0 rounded-[inherit] border border-white/10 bg-[#0B1322]"
              >
                <div className="ld-card-sheen pointer-events-none absolute inset-0 rounded-[inherit] border border-[#3DDBB0]/35 opacity-0" />
              </div>
              <div className="ld-card-content relative z-10 flex h-full flex-col justify-between">
                <div>
                  <span className="font-mono text-xs text-[#3DDBB0]">
                    Example: {EXAMPLE_PREVIEWS} previews
                  </span>
                  <p className="mt-4 font-display text-6xl font-bold tabular-nums text-[#3DDBB0]">
                    {savingsPct}%
                  </p>
                  <p className="mt-2 font-display text-xl font-semibold">
                    less spent on preview compute
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#E6EDF7]/75">
                    {EXAMPLE_PREVIEWS} previews on the Standard size ({inr(STANDARD_RATE_INR)} per awake
                    hour) over a 30-day month.
                  </p>
                </div>
                <div className="mt-8 border-t border-white/12 pt-4 font-mono text-xs text-[#E6EDF7]/65 space-y-1 tabular-nums">
                  <div>Kept awake 24/7: {inr(traditionalMonthly)} / month</div>
                  <div>With Mayfly: {inr(mayflyMonthly)} / month</div>
                  <div>Awake {activeUsagePct}% of the time</div>
                </div>
              </div>
            </div>

            <div
              data-hover-scale="subtle"
              onPointerEnter={handleCardEnter}
              onPointerLeave={handleCardLeave}
              className="ld-econ-card relative rounded-xl p-8 lg:col-span-7"
            >
              <div
                aria-hidden="true"
                className="ld-card-bg pointer-events-none absolute inset-0 rounded-[inherit] border border-black/12 bg-white"
              >
                <div className="ld-card-sheen pointer-events-none absolute inset-0 rounded-[inherit] border border-[#0B1322]/25 opacity-0" />
              </div>
              <div className="ld-card-content relative z-10 flex h-full flex-col justify-between">
                <div className="space-y-6">
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-lg font-semibold">
                        Kept awake 24/7
                      </span>
                      <span className="shrink-0 whitespace-nowrap font-mono text-xl font-bold tabular-nums sm:text-2xl">
                        {inr(traditionalMonthly)} / mo
                      </span>
                    </div>
                    <div className="mt-2 h-8 w-full rounded bg-[#E6EDF7]">
                      <div className="h-full w-full rounded bg-[#F0C27A]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-lg font-semibold">
                        With Mayfly (awake {activeUsagePct}% of the time)
                      </span>
                      <span className="shrink-0 whitespace-nowrap font-mono text-xl font-bold tabular-nums sm:text-2xl">
                        {inr(mayflyMonthly)} / mo
                      </span>
                    </div>
                    <div className="mt-2 h-8 w-full rounded bg-[#E6EDF7]">
                      <div
                        className="h-full rounded bg-[#3DDBB0] transition-all duration-300"
                        style={{ width: `${activeUsagePct}%` }}
                      />
                    </div>
                  </div>

                  <div className="rounded-lg border border-black/10 bg-[#E6EDF7] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label htmlFor="econ-slider" className="text-xs font-semibold">
                        How much of the day someone is looking: {activeUsagePct}%
                      </label>
                      {activeUsagePct !== 20 && (
                        <button
                          type="button"
                          onClick={() => setActiveUsagePct(20)}
                          className="font-mono text-xs underline cursor-pointer"
                        >
                          Reset to 20%
                        </button>
                      )}
                    </div>
                    <input
                      id="econ-slider"
                      type="range"
                      min={10}
                      max={60}
                      step={5}
                      value={activeUsagePct}
                      onChange={(e) => setActiveUsagePct(Number(e.target.value))}
                      className="mt-3 w-full accent-[#0B1322] cursor-pointer"
                    />
                  </div>
                </div>

                <p className="mt-6 border-t border-black/10 pt-4 text-xs leading-relaxed text-[#0B1322]/65">
                  An example, not customer data. Uses the same hourly rate both ways and leaves out
                  other infrastructure costs.
                </p>
              </div>
            </div>
            </div>

          </div>

          {/* Target Market & Positioning */}
          <div id="target-market" className="snap-start scroll-mt-4 mt-20 pt-6">
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="ld-market-reveal lg:col-span-6">
              <div className="flex items-center gap-2 font-mono text-xs text-[#0B1322]/60">
                <Users className="h-3.5 w-3.5" />
                <span>Who it's for</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold">
                Teams shipping on GitHub pull requests.
              </h3>
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {TARGET_SEGMENTS.map((seg) => {
                  const selected = seg.id === selectedSegment.id;
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => setSelectedSegmentId(seg.id)}
                      onPointerEnter={handleCardEnter}
                      onPointerLeave={handleCardLeave}
                      className={`relative rounded-lg p-3.5 text-left cursor-pointer ${
                        selected ? 'text-[#E6EDF7]' : 'text-[#0B1322]'
                      }`}
                    >
                      <div
                        aria-hidden="true"
                        className={`ld-card-bg pointer-events-none absolute inset-0 rounded-[inherit] border transition-colors ${
                          selected
                            ? 'border-[#0B1322] bg-[#0B1322]'
                            : 'border-black/12 bg-white'
                        }`}
                      >
                        <div
                          className={`ld-card-sheen pointer-events-none absolute inset-0 rounded-[inherit] border opacity-0 ${
                            selected ? 'border-[#3DDBB0]/45' : 'border-[#0B1322]/30'
                          }`}
                        />
                      </div>
                      <div className="ld-card-content relative z-10">
                        <span
                          className={`font-mono text-[10px] ${
                            selected ? 'text-[#3DDBB0]' : 'text-[#0B1322]/55'
                          }`}
                        >
                          {seg.category}
                        </span>
                        <p className="mt-1 font-display text-sm font-semibold">{seg.name}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 rounded-lg border border-black/12 bg-white p-4 text-xs leading-relaxed text-[#0B1322]/80">
                <strong className="font-semibold text-[#0B1322]">{selectedSegment.name}:</strong>{' '}
                {selectedSegment.need} {selectedSegment.mayflyFit}
              </div>
            </div>

            {/* Alternatives */}
            <div className="ld-market-reveal rounded-xl border border-black/12 bg-white p-6 lg:col-span-6">
              <div className="flex items-center gap-2 font-mono text-xs text-[#0B1322]/60">
                <Scale className="h-3.5 w-3.5" />
                <span>Alternatives</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold">
                Others already do previews. Here's where Mayfly fits.
              </h3>
              <div className="mt-5 space-y-2.5 text-xs">
                {ALTERNATIVES.map((alt) => (
                  <div key={alt.name} className="rounded-lg border border-black/10 bg-[#E6EDF7] p-3.5">
                    <p className="font-display text-sm font-bold text-[#0B1322]">{alt.name}</p>
                    <p className="mt-1 leading-relaxed text-[#0B1322]/75">{alt.detail}</p>
                  </div>
                ))}
                <div className="rounded-lg border border-[#0B1322] bg-[#0B1322] p-3.5 text-[#E6EDF7]">
                  <p className="font-display text-sm font-bold text-[#3DDBB0]">Mayfly</p>
                  <ul className="mt-1.5 space-y-1 leading-relaxed text-[#E6EDF7]/85">
                    <li>Builds the Dockerfile already in your repo, wherever you host production.</li>
                    <li>Priced in rupees, paid by UPI, cards or net banking. Free plan, no card needed.</li>
                    <li>Reviewers pin comments straight onto the preview; they land on the pull request.</li>
                    <li>Enterprise teams can run it on their own servers.</li>
                  </ul>
                </div>
              </div>
              <p className="mt-3 text-[11px] text-[#0B1322]/55">
                From each company's public docs and pricing pages, December 2026.
              </p>
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* BUSINESS MODEL, GTM & ROADMAP (DARK CHARCOAL)                     */}
      {/* ================================================================= */}
      <section
        id="roadmap"
        data-section-id="roadmap"
        className="relative snap-start border-t border-white/10 bg-[#0B1322] pt-20 pb-28 text-[#E6EDF7] lg:pt-28 lg:pb-32"
      >
        <AmbientGlow variant="roadmap" />
        <div className="relative z-10 mx-auto max-w-[1360px] px-6 lg:px-10">
          {/* Proposed Subscription Tiers */}
          <div id="business-model" className="scroll-mt-4">
            <p className="ld-biz-head font-mono text-xs tracking-wide text-[#F0C27A]">
              Business Model · Plans
            </p>
            <h2 className="ld-biz-head mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Pay for the hours someone is looking.
            </h2>
            <p className="ld-biz-head mt-2 text-xs text-[#E6EDF7]/60">
              The same plans as the Pricing page in the Mayfly app. Demo pricing for now: nothing is charged, and final prices will follow pilot customers.
            </p>

            <div id="business-model-area">

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {PRICING_TIERS.map((tier) => (
                  <div
                    key={tier.id}
                    onPointerEnter={handleCardEnter}
                    onPointerLeave={handleCardLeave}
                    className="ld-tier-card relative rounded-xl p-6"
                  >
                    <div
                      aria-hidden="true"
                      className="ld-card-bg pointer-events-none absolute inset-0 rounded-[inherit] border border-white/12 bg-[#111C33]"
                    >
                      <div className="ld-card-sheen pointer-events-none absolute inset-0 rounded-[inherit] border border-[#3DDBB0]/35 opacity-0" />
                    </div>
                    <div className="ld-card-content relative z-10 flex h-full flex-col justify-between">
                      <div>
                        <span className="font-mono text-[11px] text-[#3DDBB0]">{tier.tierLabel}</span>
                        <h3 className="mt-2 font-display text-2xl font-bold">{tier.name}</h3>
                        <p className="mt-2 flex items-baseline gap-1.5">
                          <span className="font-display text-3xl font-bold tracking-tight text-[#E6EDF7]">{tier.price}</span>
                          <span className="text-xs text-[#E6EDF7]/60">{tier.per}</span>
                        </p>
                        <p className="mt-1 text-sm text-[#E6EDF7]/85">{tier.audience}</p>
                        <p className="mt-3 text-xs leading-relaxed text-[#E6EDF7]/65">{tier.summary}</p>
                      </div>
                      <ul className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-[#E6EDF7]/80">
                        {tier.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3DDBB0]" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Go-to-Market Channels */}
          <div id="gtm-funnel" className="snap-start scroll-mt-4 mt-16 pt-4">
            <div className="ld-gtm-reveal mt-6 rounded-xl border border-white/12 bg-[#111C33] p-6 lg:p-8">
              <div className="flex items-center gap-2 font-mono text-xs text-[#7EB6FF]">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>How we'll find customers</span>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  'LinkedIn and direct outreach to engineering teams',
                  'Developer communities',
                  'Product Hunt launch',
                  'Technical content marketing',
                  'Open-source community engagement',
                  'Startup partnerships',
                  'Pilot customer acquisition',
                ].map((channel, i) => (
                  <div
                    key={channel}
                    onPointerEnter={handleCardEnter}
                    onPointerLeave={handleCardLeave}
                    className="relative rounded-lg p-4"
                  >
                    <div
                      aria-hidden="true"
                      className="ld-card-bg pointer-events-none absolute inset-0 rounded-[inherit] border border-white/10 bg-[#0B1322]"
                    >
                      <div className="ld-card-sheen pointer-events-none absolute inset-0 rounded-[inherit] border border-[#7EB6FF]/40 opacity-0" />
                    </div>
                    <div className="ld-card-content relative z-10">
                      <span className="font-mono text-[11px] text-[#F0C27A]">
                        0{i + 1}
                      </span>
                      <p className="mt-1 font-display text-sm font-semibold text-[#E6EDF7]">
                        {channel}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4-Phase Horizontal Roadmap */}
          <div id="product-roadmap" className="snap-start scroll-mt-4 mt-16 pt-6">
            <div className="ld-roadmap-reveal flex items-center gap-2 font-mono text-xs text-[#3DDBB0]">
              <Compass className="h-3.5 w-3.5" />
              <span>Product Roadmap</span>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {ROADMAP_PHASES.map((phase, idx) => {
                const isActive = activePhaseIdx === idx;
                return (
                  <button
                    key={phase.phase}
                    type="button"
                    onClick={() => setActivePhaseIdx(idx)}
                    onPointerEnter={handleCardEnter}
                    onPointerLeave={handleCardLeave}
                    className="ld-roadmap-reveal relative rounded-xl p-5 text-left cursor-pointer"
                  >
                    <div
                      aria-hidden="true"
                      className={`ld-card-bg pointer-events-none absolute inset-0 rounded-[inherit] border transition-colors ${
                        isActive
                          ? 'border-[#3DDBB0] bg-[#16223B]'
                          : 'border-white/10 bg-[#111C33]'
                      }`}
                    >
                      <div className="ld-card-sheen pointer-events-none absolute inset-0 rounded-[inherit] border border-[#3DDBB0]/45 opacity-0" />
                    </div>
                    <div className="ld-card-content relative z-10">
                      <span className="font-mono text-xs text-[#3DDBB0]">
                        {phase.phase} · {phase.horizon}
                      </span>
                      <h3 className="mt-1.5 font-display text-lg font-bold">{phase.title}</h3>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="ld-roadmap-reveal mt-4 rounded-xl border border-white/10 bg-[#111C33] p-6">
              <p className="text-sm text-[#E6EDF7]/80">{activePhase.focus}</p>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {activePhase.milestones.map((m) => (
                  <div
                    key={m}
                    onPointerEnter={handleCardEnter}
                    onPointerLeave={handleCardLeave}
                    className="relative rounded-lg px-3.5 py-2.5 text-xs"
                  >
                    <div
                      aria-hidden="true"
                      className="ld-card-bg pointer-events-none absolute inset-0 rounded-[inherit] border border-white/10 bg-[#0B1322]"
                    >
                      <div className="ld-card-sheen pointer-events-none absolute inset-0 rounded-[inherit] border border-[#3DDBB0]/35 opacity-0" />
                    </div>
                    <div className="ld-card-content relative z-10 flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#3DDBB0]" />
                      <span>{m}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Closing Brand Footer */}
          <div className="ld-footer-reveal mt-20 flex flex-col items-center justify-between gap-6 border-t border-white/10 pt-12 text-center sm:flex-row sm:text-left">
            <div className="flex items-center gap-4">
              <MayflyLogo className="h-10 w-10" tone="dark" />
              <div>
                <p className="font-display text-xl font-bold text-[#E6EDF7]">
                  Build. Preview. Sleep. Repeat.
                </p>
                <p className="text-xs text-[#F0C27A]">
                  Preview smarter. Ship faster. Spend less.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onReplayVideo}
                className="inline-flex items-center gap-2 rounded-md bg-[#3DDBB0] px-4 py-2 text-xs font-semibold text-[#0B1322] hover:bg-[#5FE6C2] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Watch the film again</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const prefersReducedMotion = window.matchMedia(
                    '(prefers-reduced-motion: reduce)'
                  ).matches;
                  const mainEl = document.getElementById('main-content');
                  const target = mainEl ?? window;
                  target.scrollTo({
                    top: 0,
                    behavior: prefersReducedMotion ? 'auto' : 'smooth',
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3.5 py-2 text-xs text-[#E6EDF7]/80 hover:bg-white/10 cursor-pointer"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                <span>Top</span>
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
