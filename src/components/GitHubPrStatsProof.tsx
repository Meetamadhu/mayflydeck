import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  GitMerge,
  GitPullRequest,
  Globe,
  Moon,
  Pause,
  Play,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { AmbientGlow } from './AmbientGlow';
import { SectionTip } from './SectionTip';
import { demoLink } from '../config';

type CohortFilter = 'all' | 'startups' | 'platform' | 'agencies';

interface PrActivityItem {
  id: string;
  repo: string;
  prNumber: number;
  event: 'Preview launched' | 'Entered sleep mode' | 'Cleaned up on close';
  branch: string;
  ago: string;
}

interface MockGitHubPrStats {
  cohort: CohortFilter;
  previewsLaunchedMonth: number;
  activePreviews: number;
  sleepingPreviews: number;
  cleanedUpMonth: number;
  connectedRepos: number;
  updatedAt: string;
  recentEvents: PrActivityItem[];
}

const COHORT_BASELINES: Record<
  CohortFilter,
  {
    label: string;
    launched: number;
    active: number;
    sleeping: number;
    cleaned: number;
    repos: number;
    reposSample: string[];
    branches: string[];
  }
> = {
  all: {
    label: 'All sample orgs',
    launched: 14820,
    active: 186,
    sleeping: 742,
    cleaned: 14078,
    repos: 312,
    reposSample: ['acme/web-store', 'northstar/billing-api', 'atelier/design-system', 'core/auth-edge'],
    branches: ['feat/checkout-v2', 'fix/webhook-retry', 'ui/pricing-grid', 'chore/otel-traces'],
  },
  startups: {
    label: 'SaaS Startups',
    launched: 6410,
    active: 84,
    sleeping: 318,
    cleaned: 6092,
    repos: 138,
    reposSample: ['northstar/billing-api', 'pulse/onboarding', 'harbor/analytics-ui'],
    branches: ['feat/usage-alerts', 'fix/sso-redirect', 'ui/empty-states'],
  },
  platform: {
    label: 'Platform Teams',
    launched: 5190,
    active: 62,
    sleeping: 264,
    cleaned: 4926,
    repos: 96,
    reposSample: ['core/auth-edge', 'infra/portal', 'mesh/gateway-docs'],
    branches: ['feat/token-rotation', 'perf/cache-headers', 'fix/healthcheck'],
  },
  agencies: {
    label: 'Digital Agencies',
    launched: 3220,
    active: 40,
    sleeping: 160,
    cleaned: 3060,
    repos: 78,
    reposSample: ['atelier/design-system', 'studio/commerce-next', 'craft/campaign-hub'],
    branches: ['ui/hero-motion', 'feat/locale-routing', 'fix/cart-drawer'],
  },
};

const EVENT_TYPES: PrActivityItem['event'][] = [
  'Preview launched',
  'Entered sleep mode',
  'Cleaned up on close',
];

async function fetchMockGitHubPrStats(
  cohort: CohortFilter,
  tick: number,
  signal?: AbortSignal
): Promise<MockGitHubPrStats> {
  const base = COHORT_BASELINES[cohort];
  const launchedDelta = tick * 3 + (tick % 4);
  const activeJitter = ((tick % 5) - 2) * 3;
  const sleepingJitter = ((tick % 4) - 1) * 4;

  const recentEvents: PrActivityItem[] = [0, 1, 2].map((offset) => {
    const idx = tick + offset;
    const repo = base.reposSample[idx % base.reposSample.length];
    const branch = base.branches[(idx + 1) % base.branches.length];
    const event = EVENT_TYPES[(idx + offset) % EVENT_TYPES.length];
    const prNumber = 400 + ((idx * 17 + offset * 9) % 580);
    const ago = offset === 0 ? 'Just now' : offset === 1 ? '18s ago' : '1m ago';

    return {
      id: `${cohort}-${tick}-${offset}-${prNumber}`,
      repo,
      prNumber,
      event,
      branch,
      ago,
    };
  });

  const payload: MockGitHubPrStats = {
    cohort,
    previewsLaunchedMonth: base.launched + launchedDelta,
    activePreviews: Math.max(12, base.active + activeJitter),
    sleepingPreviews: Math.max(24, base.sleeping + sleepingJitter),
    cleanedUpMonth: base.cleaned + Math.max(0, launchedDelta - 1),
    connectedRepos: base.repos,
    updatedAt: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    recentEvents,
  };

  // Fetch via a transient JSON Blob URL to exercise real async fetch/AbortController semantics
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  try {
    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(resolve, 220);
      signal?.addEventListener(
        'abort',
        () => {
          window.clearTimeout(timer);
          reject(new DOMException('Aborted', 'AbortError'));
        },
        { once: true }
      );
    });

    const response = await fetch(url, { signal });
    if (!response.ok) {
      throw new Error('Failed to load simulated PR telemetry');
    }
    return (await response.json()) as MockGitHubPrStats;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function GitHubPrStatsProof() {
  const sectionRef = useRef<HTMLElement>(null);
  const feedListRef = useRef<HTMLDivElement>(null);

  const [cohort, setCohort] = useState<CohortFilter>('all');
  const [tick, setTick] = useState(0);
  const [isLive, setIsLive] = useState(true);
  const [stats, setStats] = useState<MockGitHubPrStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(
    async (targetCohort: CohortFilter, targetTick: number, signal?: AbortSignal) => {
      setError(null);
      if (!stats) {
        setIsLoading(true);
      } else {
        setIsRefreshing(true);
      }

      try {
        const next = await fetchMockGitHubPrStats(targetCohort, targetTick, signal);
        setStats(next);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError('Unable to fetch simulated PR telemetry right now.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [stats]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadStats(cohort, tick, controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cohort, tick]);

  useEffect(() => {
    if (!isLive) return;
    const interval = window.setInterval(() => {
      setTick((prev) => prev + 1);
    }, 4500);
    return () => window.clearInterval(interval);
  }, [isLive]);

  useEffect(() => {
    const listEl = feedListRef.current;
    if (!listEl || !stats) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const rows = gsap.utils.toArray<HTMLElement>('.pr-feed-row', listEl);
    if (rows.length === 0) return;

    const tween = gsap.fromTo(
      rows,
      { opacity: 0.4, y: 6 },
      {
        opacity: 1,
        y: 0,
        duration: 0.28,
        stagger: 0.04,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      }
    );

    return () => {
      tween.kill();
    };
  }, [stats?.updatedAt]);

  const handleCohortChange = (nextCohort: CohortFilter) => {
    setCohort(nextCohort);
    setTick(0);
  };

  return (
    <section
      ref={sectionRef}
      id="pr-social-proof"
      aria-label="Sample pull request activity (illustrative data)"
      className="relative snap-start border-t border-white/10 bg-[#111C33] py-16 text-[#E6EDF7] lg:py-20"
    >
      <AmbientGlow variant="proof" />
      <div className="relative z-10 mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs tracking-wide text-[#7EB6FF]">
              Sample data · not real customers
            </p>
            <h2 className="mt-2 max-w-2xl font-display text-2xl font-bold tracking-tight sm:text-3xl">
              What preview activity could look like at scale.
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#E6EDF7]/65">
              Every number in this section is generated in your browser to show the idea. Mayfly has no paying
              customers yet; the working product is on the{' '}
              <a
                href={demoLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#3DDBB0] underline underline-offset-2 hover:text-[#5FE6C2]"
              >
                live demo server
              </a>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'startups', 'platform', 'agencies'] as CohortFilter[]).map((key) => {
              const isSelected = cohort === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleCohortChange(key)}
                  className={`rounded-md px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3DDBB0] ${
                    isSelected
                      ? 'bg-[#3DDBB0] font-semibold text-[#0B1322]'
                      : 'border border-white/12 bg-[#0B1322] text-[#E6EDF7]/75 hover:border-white/30 hover:text-[#E6EDF7]'
                  }`}
                >
                  {COHORT_BASELINES[key].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Control & Timestamp Strip */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-white/10 py-3 font-mono text-xs text-[#E6EDF7]/65">
          <div className="flex flex-wrap items-center gap-3">
            <span>{isLive ? 'Sample stream: running (4.5s)' : 'Sample stream: paused'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {stats ? `${stats.connectedRepos} sample repos` : 'Generating sample data...'}
            </span>
            {stats && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Updated {stats.updatedAt}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsLive((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-[#0B1322] px-3 py-1.5 text-xs text-[#E6EDF7]/85 transition-colors hover:border-[#3DDBB0]/50 hover:text-[#3DDBB0] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isLive ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>{isLive ? 'Pause Feed' : 'Resume Feed'}</span>
            </button>
            <button
              type="button"
              onClick={() => setTick((prev) => prev + 1)}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-[#0B1322] px-3 py-1.5 text-xs text-[#E6EDF7]/85 transition-colors hover:border-[#7EB6FF]/50 hover:text-[#7EB6FF] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div
            role="alert"
            className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-400/30 bg-[#0B1322] p-4 text-xs text-red-200"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadStats(cohort, tick)}
              className="rounded-md bg-white/10 px-3 py-1.5 font-mono text-xs text-white hover:bg-white/20 cursor-pointer"
            >
              Retry Fetch
            </button>
          </div>
        )}

        {/* Loading Skeleton vs Live Telemetry Grid */}
        {isLoading && !stats ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="h-32 rounded-xl border border-white/10 bg-[#0B1322] p-5"
              >
                <div className="h-3 w-32 rounded bg-white/10" />
                <div className="mt-5 h-8 w-24 rounded bg-white/15" />
                <div className="mt-3 h-3 w-28 rounded bg-white/10" />
              </div>
            ))}
          </div>
        ) : (
          stats && (
            <>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-white/12 bg-[#0B1322] p-5">
                  <div className="flex items-center justify-between font-mono text-xs text-[#E6EDF7]/65">
                    <span>Previews launched this month</span>
                    <GitPullRequest className="h-3.5 w-3.5 text-[#3DDBB0]" />
                  </div>
                  <p className="mt-4 font-display text-4xl font-bold tabular-nums text-[#3DDBB0]">
                    {stats.previewsLaunchedMonth.toLocaleString()}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[#E6EDF7]/55">
                    30-day rolling total (simulated)
                  </p>
                </div>

                <div className="rounded-xl border border-white/12 bg-[#0B1322] p-5">
                  <div className="flex items-center justify-between font-mono text-xs text-[#E6EDF7]/65">
                    <span>Active PR environments</span>
                    <Globe className="h-3.5 w-3.5 text-[#7EB6FF]" />
                  </div>
                  <p className="mt-4 font-display text-4xl font-bold tabular-nums text-[#E6EDF7]">
                    {stats.activePreviews.toLocaleString()}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[#7EB6FF]/85">
                    Currently serving live review URLs
                  </p>
                </div>

                <div className="rounded-xl border border-white/12 bg-[#0B1322] p-5">
                  <div className="flex items-center justify-between font-mono text-xs text-[#E6EDF7]/65">
                    <span>Idle containers sleeping</span>
                    <Moon className="h-3.5 w-3.5 text-[#F0C27A]" />
                  </div>
                  <p className="mt-4 font-display text-4xl font-bold tabular-nums text-[#F0C27A]">
                    {stats.sleepingPreviews.toLocaleString()}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[#E6EDF7]/55">
                    Paused with URLs retained
                  </p>
                </div>

                <div className="rounded-xl border border-white/12 bg-[#0B1322] p-5">
                  <div className="flex items-center justify-between font-mono text-xs text-[#E6EDF7]/65">
                    <span>Cleanups on PR close</span>
                    <Trash2 className="h-3.5 w-3.5 text-[#3DDBB0]" />
                  </div>
                  <p className="mt-4 font-display text-4xl font-bold tabular-nums text-[#E6EDF7]">
                    {stats.cleanedUpMonth.toLocaleString()}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[#E6EDF7]/55">
                    Automated container teardown
                  </p>
                </div>
              </div>

              {/* Recent Simulated Webhook Stream */}
              <div
                ref={feedListRef}
                className="mt-4 rounded-xl border border-white/10 bg-[#0B1322] p-5"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#E6EDF7]/60">
                  <span>Recent Simulated GitHub PR Events</span>
                  <span>Mock stream for presentation demonstration</span>
                </div>
                <div className="divide-y divide-white/8">
                  {stats.recentEvents.map((item) => {
                    const isLaunch = item.event === 'Preview launched';
                    const isSleep = item.event === 'Entered sleep mode';
                    return (
                      <div
                        key={item.id}
                        className="pr-feed-row flex flex-col justify-between gap-2 py-2.5 font-mono text-xs sm:flex-row sm:items-center"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          {isLaunch ? (
                            <GitPullRequest className="h-3.5 w-3.5 shrink-0 text-[#3DDBB0]" />
                          ) : isSleep ? (
                            <Moon className="h-3.5 w-3.5 shrink-0 text-[#F0C27A]" />
                          ) : (
                            <GitMerge className="h-3.5 w-3.5 shrink-0 text-[#7EB6FF]" />
                          )}
                          <span className="font-semibold text-[#E6EDF7]">
                            {item.repo} #{item.prNumber}
                          </span>
                          <span className="text-[#E6EDF7]/35">·</span>
                          <span className="text-[#E6EDF7]/65">{item.branch}</span>
                        </div>
                        <div className="flex items-center gap-3 tabular-nums">
                          <span
                            className={
                              isLaunch
                                ? 'text-[#3DDBB0]'
                                : isSleep
                                ? 'text-[#F0C27A]'
                                : 'text-[#7EB6FF]'
                            }
                          >
                            {item.event}
                          </span>
                          <span className="text-[#E6EDF7]/40">·</span>
                          <span className="text-[#E6EDF7]/55">{item.ago}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )
        )}

        <SectionTip
          sectionLabel="Simulated Telemetry"
          tone="dark"
          className="mt-5"
          tip="Switch organization cohorts above or pause the 4.5-second live stream to inspect individual simulated webhook events."
        />
      </div>
    </section>
  );
}
