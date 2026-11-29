import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp, Check, Compass, Play, TrendingUp, Users } from 'lucide-react';
import {
  PRICING_TIERS,
  ROADMAP_PHASES,
  TARGET_SEGMENTS,
} from '../data/launchVideoData';
import { MayflyLogo } from './MayflyLogo';
import { AmbientGlow } from './AmbientGlow';
import { SectionTip } from './SectionTip';

gsap.registerPlugin(ScrollTrigger);

interface LaunchDetailsProps {
  onReplayVideo: () => void;
}

type LandmarkId =
  | 'economics'
  | 'target-market'
  | 'business-model'
  | 'gtm-funnel'
  | 'product-roadmap';

const DETAIL_LANDMARKS: { id: LandmarkId; index: string; label: string }[] = [
  { id: 'economics', index: '01', label: 'Cost Savings' },
  { id: 'target-market', index: '02', label: 'Market & Fit' },
  { id: 'business-model', index: '03', label: 'Business Model' },
  { id: 'gtm-funnel', index: '04', label: 'Go-to-Market' },
  { id: 'product-roadmap', index: '05', label: 'Roadmap' },
];

interface SectionProgressBarProps {
  progress: number;
  tone: 'light' | 'dark';
  label: string;
}

function SectionProgressBar({ progress, tone, label }: SectionProgressBarProps) {
  const clamped = Math.min(1, Math.max(0, progress));
  const remaining = 1 - clamped;
  const pctRemaining = Math.round(remaining * 100);

  return (
    <div
      role="progressbar"
      aria-label={`${label} remaining content`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pctRemaining}
      aria-valuetext={pctRemaining === 0 ? 'Section complete' : `${pctRemaining}% remaining`}
      className={`mt-4 py-2.5 md:sticky md:top-0 md:z-20 md:backdrop-blur-sm ${
        tone === 'light' ? 'md:bg-[#E6EDF7]/92' : 'md:bg-[#0B1322]/92'
      }`}
    >
      <div
        className={`mb-1.5 flex items-center justify-between gap-4 font-mono text-[11px] tabular-nums ${
          tone === 'light' ? 'text-[#0B1322]/60' : 'text-[#E6EDF7]/60'
        }`}
      >
        <span className="truncate">{label}</span>
        <span className="whitespace-nowrap shrink-0">
          {pctRemaining === 0 ? 'Section complete' : `${pctRemaining}% remaining`}
        </span>
      </div>
      <div
        className={`h-[2px] w-full overflow-hidden rounded-full ${
          tone === 'light' ? 'bg-black/10' : 'bg-white/10'
        }`}
      >
        <div
          className={`h-full w-full origin-right transition-transform duration-100 ease-out motion-reduce:transition-none ${
            tone === 'light' ? 'bg-[#0B1322]/80' : 'bg-[#3DDBB0]/85'
          }`}
          style={{ transform: `scaleX(${remaining})` }}
        />
      </div>
    </div>
  );
}

export function LaunchDetails({ onReplayVideo }: LaunchDetailsProps) {
  const detailsRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);

  const [activeUsagePct, setActiveUsagePct] = useState(20);
  const [selectedSegmentId, setSelectedSegmentId] = useState(TARGET_SEGMENTS[0].id);
  const [activePhaseIdx, setActivePhaseIdx] = useState(0);
  const [detailsProgress, setDetailsProgress] = useState(0);
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);
  const [activeLandmarkId, setActiveLandmarkId] = useState<LandmarkId>('economics');
  const [sectionProgress, setSectionProgress] = useState<Record<LandmarkId, number>>({
    economics: 0,
    'target-market': 0,
    'business-model': 0,
    'gtm-funnel': 0,
    'product-roadmap': 0,
  });

  const traditionalMonthly = 360;
  const mayflyMonthly = Math.round(traditionalMonthly * (activeUsagePct / 100));
  const savingsPct = Math.round(((traditionalMonthly - mayflyMonthly) / traditionalMonthly) * 100);

  const selectedSegment =
    TARGET_SEGMENTS.find((s) => s.id === selectedSegmentId) ?? TARGET_SEGMENTS[0];
  const activePhase = ROADMAP_PHASES[activePhaseIdx];

  useEffect(() => {
    const container = detailsRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scroller = document.getElementById('main-content') ?? undefined;

    const triggerIds: Record<LandmarkId, string> = {
      economics: 'economics-area',
      'target-market': 'target-market',
      'business-model': 'business-model-area',
      'gtm-funnel': 'gtm-funnel',
      'product-roadmap': 'product-roadmap',
    };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        scroller,
        trigger: container,
        start: 'top 75%',
        end: 'bottom 85%',
        onEnter: () => setIsDetailsVisible(true),
        onLeave: () => setIsDetailsVisible(false),
        onEnterBack: () => setIsDetailsVisible(true),
        onLeaveBack: () => setIsDetailsVisible(false),
        onUpdate: (self) => {
          const p = Math.min(1, Math.max(0, self.progress));
          setDetailsProgress(p);
          if (railFillRef.current) {
            if (prefersReducedMotion) {
              railFillRef.current.style.transform = `scaleX(${p})`;
            } else {
              gsap.set(railFillRef.current, { scaleX: p });
            }
          }
        },
      });

      // Individual ScrollTriggers for each major section within LaunchDetails

      DETAIL_LANDMARKS.forEach((landmark, idx) => {
        const el = document.getElementById(triggerIds[landmark.id]);
        if (!el) return;
        const isLast = idx === DETAIL_LANDMARKS.length - 1;

        ScrollTrigger.create({
          scroller,
          trigger: el,
          start: 'top 72%',
          end: isLast ? 'bottom bottom' : 'bottom 35%',
          onUpdate: (self) => {
            const p = Math.min(1, Math.max(0, self.progress));
            setSectionProgress((prev) =>
              Math.abs(prev[landmark.id] - p) < 0.005 ? prev : { ...prev, [landmark.id]: p }
            );
          },
        });
      });

      // Subtle fade-in and slide-up entrance animations for headings and content blocks
      if (!prefersReducedMotion) {
        const revealGroup = (
          selector: string,
          triggerSelector: string,
          stagger = 0.08,
          yOffset = 22
        ) => {
          const targets = gsap.utils.toArray<HTMLElement>(selector, container);
          if (targets.length === 0) return;
          gsap.from(targets, {
            y: yOffset,
            opacity: 0,
            duration: 0.65,
            stagger,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              scroller,
              trigger: triggerSelector,
              start: 'top 84%',
              once: true,
            },
          });
        };

        revealGroup('.ld-econ-head', '#economics', 0.08, 18);
        revealGroup('.ld-econ-card', '#economics-area', 0.1, 24);
        revealGroup('.ld-market-reveal', '#target-market', 0.09, 22);
        revealGroup('.ld-biz-head', '#roadmap', 0.08, 18);
        revealGroup('.ld-tier-card', '#business-model-area', 0.08, 22);
        revealGroup('.ld-gtm-reveal', '.ld-gtm-reveal', 0.06, 20);
        revealGroup('.ld-roadmap-reveal', '#product-roadmap', 0.08, 20);
        revealGroup('.ld-footer-reveal', '.ld-footer-reveal', 0.08, 18);
      }
    }, container);

    ScrollTrigger.refresh();

    // Track active subsection landmark inside LaunchDetails without outer-section overlap
    const landmarkByEl = new Map<HTMLElement, LandmarkId>();
    DETAIL_LANDMARKS.forEach((l) => {
      const el = document.getElementById(triggerIds[l.id]);
      if (el) landmarkByEl.set(el, l.id);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const landmarkId = landmarkByEl.get(entry.target as HTMLElement);
            if (landmarkId) setActiveLandmarkId(landmarkId);
          }
        });
      },
      { root: scroller ?? null, rootMargin: '-35% 0px -45% 0px', threshold: 0.01 }
    );

    landmarkByEl.forEach((_, el) => observer.observe(el));

    return () => {
      const hoverLayers = container.querySelectorAll('.ld-card-bg, .ld-card-content, .ld-card-sheen');
      if (hoverLayers.length > 0) gsap.killTweensOf(hoverLayers);
      ctx.revert();
      observer.disconnect();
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

  const scrollToLandmark = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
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
            Infrastructure Cost Economics
          </p>
          <h2 className="ld-econ-head mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Stop paying 24/7 compute for previews active a few hours a day.
          </h2>

          <div id="economics-area">
            <SectionProgressBar
              progress={sectionProgress.economics}
              tone="light"
              label="01 · Cost Savings & Economics"
            />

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
                    Illustrative Running-Compute Scenario
                  </span>
                  <p className="mt-4 font-display text-6xl font-bold tabular-nums text-[#3DDBB0]">
                    {savingsPct}%
                  </p>
                  <p className="mt-2 font-display text-xl font-semibold">
                    Potential running-compute savings
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#E6EDF7]/75">
                    Based on 10 preview environments at $0.05 per running environment per hour over a
                    30-day month.
                  </p>
                </div>
                <div className="mt-8 border-t border-white/12 pt-4 font-mono text-xs text-[#E6EDF7]/65 space-y-1 tabular-nums">
                  <div>Traditional monthly compute: $360</div>
                  <div>Mayfly estimated running compute: ${mayflyMonthly}</div>
                  <div>Active usage assumption: {activeUsagePct}%</div>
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
                    <div className="flex items-baseline justify-between">
                      <span className="font-display text-lg font-semibold">
                        Always-on staging (100% uptime)
                      </span>
                      <span className="font-mono text-2xl font-bold tabular-nums">$360 / mo</span>
                    </div>
                    <div className="mt-2 h-8 w-full rounded bg-[#E6EDF7]">
                      <div className="h-full w-full rounded bg-[#F0C27A]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between">
                      <span className="font-display text-lg font-semibold">
                        Mayfly estimated running compute ({activeUsagePct}% active)
                      </span>
                      <span className="font-mono text-2xl font-bold tabular-nums">
                        ${mayflyMonthly} / mo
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
                        Active usage assumption: {activeUsagePct}%
                      </label>
                      {activeUsagePct !== 20 && (
                        <button
                          type="button"
                          onClick={() => setActiveUsagePct(20)}
                          className="font-mono text-xs underline cursor-pointer"
                        >
                          Reset to 20% scenario ($72 / 80%)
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
                  Disclaimer: Assumes 20% active usage over a 30-day month at $0.05 per running
                  environment per hour and excludes other infrastructure expenses. Illustrative
                  estimates only, not verified customer results.
                </p>
              </div>
            </div>
            </div>

            <SectionTip
              sectionLabel="Cost Calculator"
              tone="light"
              className="mt-6"
              tip="Drag the active usage assumption slider between 10% and 60% to model monthly running-compute savings vs. always-on staging."
            />
          </div>

          {/* Target Market & Positioning */}
          <div id="target-market" className="snap-start scroll-mt-4 mt-20 pt-6">
            <SectionProgressBar
              progress={sectionProgress['target-market']}
              tone="light"
              label="02 · Target Market & Competitive Fit"
            />
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="ld-market-reveal lg:col-span-6">
              <div className="flex items-center gap-2 font-mono text-xs text-[#0B1322]/60">
                <Users className="h-3.5 w-3.5" />
                <span>Target Market Topology</span>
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

            {/* Positioning Matrix */}
            <div className="ld-market-reveal rounded-xl border border-black/12 bg-white p-6 lg:col-span-6">
              <p className="font-mono text-xs text-[#0B1322]/60">
                Intended Competitive Positioning
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold">
                Mayfly focus vs. common alternatives.
              </h3>
              <div className="mt-5 space-y-3 text-xs">
                {[
                  {
                    pillar: 'GitHub-first workflow',
                    detail: 'Direct PR webhook lifecycle instead of shared staging queues or ad-hoc CI scripts.',
                  },
                  {
                    pillar: 'Automatic sleep and wake',
                    detail: 'Suspends idle previews automatically and wakes on incoming access without manual resets.',
                  },
                  {
                    pillar: 'Cost visibility & lifecycle automation',
                    detail: 'Tracks active compute estimates per pull request and removes resources when PRs close.',
                  },
                  {
                    pillar: 'Simplified preview management',
                    detail: 'Focused preview UX built for engineering, QA, and stakeholders without cluster sprawl.',
                  },
                ].map((row) => (
                  <div
                    key={row.pillar}
                    onPointerEnter={handleCardEnter}
                    onPointerLeave={handleCardLeave}
                    className="relative rounded-lg p-3.5"
                  >
                    <div
                      aria-hidden="true"
                      className="ld-card-bg pointer-events-none absolute inset-0 rounded-[inherit] border border-black/10 bg-[#E6EDF7]"
                    >
                      <div className="ld-card-sheen pointer-events-none absolute inset-0 rounded-[inherit] border border-[#0B1322]/25 opacity-0" />
                    </div>
                    <div className="ld-card-content relative z-10">
                      <p className="font-display text-sm font-bold text-[#0B1322]">{row.pillar}</p>
                      <p className="mt-1 text-[#0B1322]/75">{row.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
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
              <SectionProgressBar
                progress={sectionProgress['business-model']}
                tone="dark"
                label="03 · Business Model · Plans"
              />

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
            <SectionProgressBar
              progress={sectionProgress['gtm-funnel']}
              tone="dark"
              label="04 · Go-to-Market Growth Funnel"
            />
            <div className="ld-gtm-reveal mt-6 rounded-xl border border-white/12 bg-[#111C33] p-6 lg:p-8">
              <div className="flex items-center gap-2 font-mono text-xs text-[#7EB6FF]">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>Go-to-Market Growth Funnel</span>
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
            <SectionProgressBar
              progress={sectionProgress['product-roadmap']}
              tone="dark"
              label="05 · 4-Phase Product Roadmap"
            />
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

            <SectionTip
              sectionLabel="Roadmap Phases"
              tone="dark"
              className="mt-5"
              tip="Select any phase card above to inspect its target horizon, strategic focus, and three concrete delivery milestones."
            />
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
                <span>Replay Launch Video</span>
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

      {/* Subtle Bottom Scroll-Progress Guide for LaunchDetails */}
      <div
        aria-label="Launch details scroll progress"
        className={`fixed inset-x-0 bottom-0 z-30 transition-all duration-200 ease-out ${
          isDetailsVisible
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        {/* Compact floating landmark indicator */}
        <div className="mx-auto mb-3 flex w-fit max-w-[calc(100vw-1.5rem)] items-center gap-2.5 overflow-x-auto rounded-lg border border-white/12 bg-[#0B1322]/90 px-3 py-1.5 text-[#E6EDF7] shadow-lg backdrop-blur-md sm:gap-3 sm:px-3.5">
          <div className="flex items-center gap-2 sm:gap-3">
            {DETAIL_LANDMARKS.map((landmark) => {
              const isCurrent = activeLandmarkId === landmark.id;
              const segFill = sectionProgress[landmark.id];

              return (
                <button
                  key={landmark.id}
                  type="button"
                  onClick={() => scrollToLandmark(landmark.id)}
                  className="group flex flex-col items-start gap-1 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3DDBB0]"
                >
                  <span
                    className={`font-mono text-[10px] transition-colors duration-150 sm:text-[11px] ${
                      isCurrent
                        ? 'font-medium text-[#3DDBB0]'
                        : 'text-[#E6EDF7]/60 group-hover:text-[#E6EDF7]'
                    }`}
                  >
                    <span className="hidden sm:inline">{landmark.index} · </span>
                    <span>{landmark.label}</span>
                  </span>
                  <span className="relative h-[2px] w-full min-w-[32px] overflow-hidden rounded-full bg-white/12 sm:min-w-[44px]">
                    <span
                      className="block h-full origin-left bg-[#3DDBB0] transition-transform duration-150"
                      style={{ transform: `scaleX(${segFill})` }}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          <span
            aria-hidden="true"
            className="h-4 w-px bg-white/12"
          />

          <span className="font-mono text-[11px] tabular-nums text-[#F0C27A] whitespace-nowrap shrink-0">
            {Math.round(detailsProgress * 100)}%
          </span>
        </div>

        {/* Flush hairline bottom progress rail */}
        <div className="h-[2px] w-full bg-white/10">
          <div
            ref={railFillRef}
            className="h-full w-full origin-left bg-[#3DDBB0]"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>
    </div>
  );
}
