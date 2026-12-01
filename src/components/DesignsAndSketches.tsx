import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ExternalLink,
  GitBranch,
  GitPullRequest,
  Globe,
  PenTool,
  Power,
  RefreshCw,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  INITIAL_SHOWCASE_ENVS,
  KINETIC_BLADES,
  ShowcaseEnvironment,
} from '../data/launchVideoData';
import { AmbientGlow } from './AmbientGlow';
import { SectionTip } from './SectionTip';
import { demoLink } from '../config';

gsap.registerPlugin(ScrollTrigger);

type SketchTab = 'branching' | 'sleepwake' | 'wireframe' | 'lifecycle';

export function DesignsAndSketches() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeBladeId, setActiveBladeId] = useState(KINETIC_BLADES[0].id);
  const [activeSketch, setActiveSketch] = useState<SketchTab>('branching');
  const [inkReplayKey, setInkReplayKey] = useState(0);

  // Conceptual UI Design state
  const [envs, setEnvs] = useState<ShowcaseEnvironment[]>(INITIAL_SHOWCASE_ENVS);
  const [repoFilter, setRepoFilter] = useState<'all' | 'acme/web-store' | 'acme/api-core'>('all');

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      const paths = gsap.utils.toArray<SVGGeometryElement>('.sketch-ink-line');
      paths.forEach((p) => {
        const len = p.getTotalLength ? p.getTotalLength() : 280;
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(p, {
          strokeDashoffset: 0,
          duration: 0.9,
          ease: 'power2.out',
          stagger: 0.05,
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, [activeSketch, inkReplayKey]);

  const handleToggleEnv = (id: string) => {
    setEnvs((prev) =>
      prev.map((env) => {
        if (env.id !== id) return env;
        const nextStatus = env.status === 'Running' ? 'Sleeping' : 'Running';
        return {
          ...env,
          status: nextStatus,
          cpuUsage: nextStatus === 'Running' ? '0.22 vCPU' : '0.00 vCPU',
          memoryUsage: nextStatus === 'Running' ? '290 MB' : '0 MB',
          estHourlyCost: nextStatus === 'Running' ? '$0.05 / hr' : '$0.00 / hr (sleeping)',
        };
      })
    );
  };

  const filteredEnvs = envs.filter((e) => repoFilter === 'all' || e.repo === repoFilter);

  const sketchTabs: { id: SketchTab; label: string; caption: string }[] = [
    {
      id: 'branching',
      label: '01. Branch Isolation Sketch',
      caption: 'Hand-drawn system topology showing parallel GitHub PRs isolated in separate containers.',
    },
    {
      id: 'sleepwake',
      label: '02. Sleep & Wake Sketch',
      caption: 'State-machine napkin sketch mapping idle sleep transitions and request-triggered wake.',
    },
    {
      id: 'wireframe',
      label: '03. Console UI Wireframe',
      caption: 'Early architectural wireframe of the Mayfly environment list, PR metadata, and cost readout.',
    },
    {
      id: 'lifecycle',
      label: '04. 9-Stage Pipeline Sketch',
      caption: 'Full end-to-end webhook, build, URL posting, sleep/wake, and PR-close cleanup flow.',
    },
  ];

  const currentSketchMeta = sketchTabs.find((t) => t.id === activeSketch) ?? sketchTabs[0];

  return (
    <div ref={rootRef} id="designs-sketches" data-section-id="designs-sketches">
      {/* ================================================================= */}
      {/* A. KINETIC BLADE MOTION STUDY (INSPIRED BY UPLOADED VIDEO)        */}
      {/* ================================================================= */}
      <section className="relative snap-start border-t border-white/10 bg-[#111C33] py-20 text-[#E6EDF7]">
        <AmbientGlow variant="studio" />
        <div className="relative z-10 mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-mono text-xs tracking-wide text-[#F0C27A]">
                Designs &amp; Sketches · Kinetic Motion Study
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Interactive expanding feature blades.
              </h2>
            </div>
            <p className="text-xs text-[#E6EDF7]/60">
              Hover or click any blade to inspect its architectural sketch
            </p>
          </div>

          {/* Flowing Ribbon Backdrop + 5 Interactive Expanding Blades */}
          <div className="relative mt-10 overflow-hidden rounded-2xl border border-white/12 bg-[#08101D] p-5 sm:p-8">
            <svg
              viewBox="0 0 1200 220"
              className="pointer-events-none absolute right-0 bottom-0 left-0 h-44 w-full opacity-35"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 150 C280 70, 560 210, 1200 110"
                stroke="#F0C27A"
                strokeWidth="1.4"
              />
              <path
                d="M0 185 C340 220, 740 80, 1200 165"
                stroke="#7EB6FF"
                strokeWidth="1.2"
              />
              <path
                d="M0 120 C410 190, 810 60, 1200 140"
                stroke="#3DDBB0"
                strokeWidth="1.2"
                strokeOpacity="0.55"
              />
            </svg>

            <div className="relative flex min-h-[340px] flex-col gap-3 lg:flex-row lg:items-stretch">
              {KINETIC_BLADES.map((blade) => {
                const isOpen = activeBladeId === blade.id;
                return (
                  <button
                    key={blade.id}
                    type="button"
                    onMouseEnter={() => setActiveBladeId(blade.id)}
                    onClick={() => setActiveBladeId(blade.id)}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-xl border p-5 text-left transition-all duration-500 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3DDBB0]"
                    style={{
                      flex: isOpen ? 3.5 : 1,
                      borderColor: isOpen ? blade.accentHex : 'rgba(255,255,255,0.12)',
                      background: isOpen
                        ? 'linear-gradient(165deg, rgba(22,34,59,0.96) 0%, rgba(8,16,29,0.98) 100%)'
                        : 'linear-gradient(180deg, rgba(17,28,51,0.86) 0%, rgba(8,16,29,0.92) 100%)',
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span style={{ color: blade.accentHex }}>{blade.num}</span>
                        {isOpen && (
                          <span className="text-[#E6EDF7]/60">{blade.spec}</span>
                        )}
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-[#E6EDF7] sm:text-xl">
                        {blade.label}
                      </h3>
                      {isOpen && (
                        <>
                          <p className="mt-2 font-display text-base font-medium text-[#E6EDF7]/90">
                            {blade.headline}
                          </p>
                          <p className="mt-2 max-w-md text-xs leading-relaxed text-[#E6EDF7]/70">
                            {blade.summary}
                          </p>
                        </>
                      )}
                    </div>

                    {/* Blade Footer Sketch Diagram */}
                    <div className="mt-6">
                      {isOpen ? (
                        <div className="rounded-lg border border-white/10 bg-[#0B1322] p-3.5">
                          <svg viewBox="0 0 320 68" className="h-16 w-full" fill="none">
                            {blade.sketchType === 'branch' && (
                              <>
                                <line x1="12" y1="34" x2="90" y2="34" stroke="#E6EDF7" strokeWidth="1.6" />
                                <path d="M90 34 C120 34, 120 14, 160 14 H296" stroke="#3DDBB0" strokeWidth="1.8" />
                                <path d="M90 34 C120 34, 120 54, 160 54 H296" stroke="#7EB6FF" strokeWidth="1.8" />
                                <circle cx="296" cy="14" r="5" fill="#3DDBB0" />
                                <circle cx="296" cy="54" r="5" fill="#7EB6FF" />
                              </>
                            )}
                            {blade.sketchType === 'container' && (
                              <>
                                <rect x="12" y="12" width="120" height="44" rx="4" stroke="#7EB6FF" strokeWidth="1.6" strokeDasharray="4 3" />
                                <text x="24" y="38" fill="#E6EDF7" fontSize="10" fontFamily="JetBrains Mono">PR #418 build</text>
                                <path d="M136 34 H184" stroke="#7EB6FF" strokeWidth="1.8" />
                                <rect x="188" y="12" width="120" height="44" rx="4" fill="#13203A" stroke="#3DDBB0" strokeWidth="1.6" />
                                <text x="198" y="38" fill="#3DDBB0" fontSize="10" fontFamily="JetBrains Mono">pr-418.mayfly</text>
                              </>
                            )}
                            {blade.sketchType === 'sleep' && (
                              <>
                                <path d="M12 18 H90 L130 54 H304" stroke="#F0C27A" strokeWidth="2" />
                                <text x="148" y="42" fill="#F0C27A" fontSize="10" fontFamily="JetBrains Mono">Sleeping (0 active compute)</text>
                              </>
                            )}
                            {blade.sketchType === 'wake' && (
                              <>
                                <path d="M12 52 H110 L150 18 H304" stroke="#3DDBB0" strokeWidth="2" />
                                <circle cx="150" cy="18" r="5" fill="#3DDBB0" />
                                <text x="166" y="38" fill="#E6EDF7" fontSize="10" fontFamily="JetBrains Mono">HTTP access wakes container</text>
                              </>
                            )}
                            {blade.sketchType === 'cleanup' && (
                              <>
                                <rect x="16" y="14" width="90" height="40" rx="4" stroke="#E6EDF7" strokeOpacity="0.4" strokeDasharray="3 3" />
                                <path d="M116 34 H196" stroke="#7EB6FF" strokeWidth="1.8" />
                                <text x="206" y="38" fill="#7EB6FF" fontSize="10" fontFamily="JetBrains Mono">PR Closed → Clean</text>
                              </>
                            )}
                          </svg>
                        </div>
                      ) : (
                        <div
                          className="h-1 w-full rounded-full opacity-60"
                          style={{ backgroundColor: blade.accentHex }}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          <SectionTip
            sectionLabel="Kinetic Blades"
            tone="dark"
            className="mt-5"
            tip="Hover or click any blade to expand its architectural schematic and inspect how PR lifecycle stages fit together."
          />
        </div>
      </section>

      {/* ================================================================= */}
      {/* B. HAND-DRAWN ARCHITECTURAL & UI SKETCHBOOK (OFF-WHITE DRAFTING)  */}
      {/* ================================================================= */}
      <section className="relative snap-start border-t border-black/10 bg-[#E6EDF7] py-20 text-[#0B1322] lg:py-28">
        <AmbientGlow variant="drafting" />
        <div className="relative z-10 mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-mono text-xs tracking-wide text-[#0B1322]/60">
                System Blueprints &amp; Hand-Drawn Sketches
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Product architecture sketched from first principles.
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setInkReplayKey((k) => k + 1)}
              className="inline-flex items-center gap-2 rounded-md bg-[#0B1322] px-4 py-2 text-xs font-semibold text-[#3DDBB0] hover:bg-[#16223B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay Ink Sketch</span>
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Sketch Selector List */}
            <div className="space-y-2.5 lg:col-span-4">
              {sketchTabs.map((tab) => {
                const isSelected = activeSketch === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveSketch(tab.id)}
                    className={`flex w-full flex-col rounded-xl border p-4 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#0B1322] bg-[#0B1322] text-[#E6EDF7]'
                        : 'border-black/12 bg-white text-[#0B1322] hover:border-black/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-base font-bold">{tab.label}</span>
                      <PenTool
                        className={`h-3.5 w-3.5 ${
                          isSelected ? 'text-[#3DDBB0]' : 'text-[#0B1322]/50'
                        }`}
                      />
                    </div>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed ${
                        isSelected ? 'text-[#E6EDF7]/75' : 'text-[#0B1322]/65'
                      }`}
                    >
                      {tab.caption}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Interactive Drafting Canvas */}
            <div className="rounded-xl border border-black/15 bg-white p-6 lg:col-span-8 lg:p-8">
              <div className="mb-4 flex items-center justify-between border-b border-black/10 pb-3 font-mono text-xs text-[#0B1322]/65">
                <span>{currentSketchMeta.label}</span>
                <span>Drafting Scale 1:1 · Vector Ink</span>
              </div>

              <div
                key={`${activeSketch}-${inkReplayKey}`}
                className="overflow-hidden rounded-lg border border-black/10 p-4"
                style={{
                  backgroundColor: '#F5FAF7',
                  backgroundImage:
                    'linear-gradient(to right, rgba(11,19,34,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,19,34,0.04) 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              >
                {activeSketch === 'branching' && (
                  <svg viewBox="0 0 680 310" className="w-full" fill="none">
                    {/* GitHub Repo Box */}
                    <rect x="24" y="110" width="130" height="84" rx="6" stroke="#0B1322" strokeWidth="2" className="sketch-ink-line" />
                    <text x="42" y="148" fill="#0B1322" fontSize="13" fontFamily="JetBrains Mono" fontWeight="600">GitHub Repo</text>
                    <text x="42" y="168" fill="#0B1322" fontSize="11" fontFamily="JetBrains Mono" opacity="0.65">main + PRs</text>

                    {/* Branch Splines */}
                    <path d="M154 130 C220 130, 210 56, 290 56" stroke="#0B1322" strokeWidth="2" className="sketch-ink-line" />
                    <path d="M154 152 L290 152" stroke="#0B1322" strokeWidth="2" className="sketch-ink-line" />
                    <path d="M154 174 C220 174, 210 248, 290 248" stroke="#0B1322" strokeWidth="2" className="sketch-ink-line" />

                    {/* 3 Isolated Containers */}
                    {[
                      { y: 26, title: 'Container PR #412', url: '/p/acme/web/412', fill: '#B3D4FF' },
                      { y: 122, title: 'Container PR #418', url: '/p/acme/web/418', fill: '#3DDBB0' },
                      { y: 218, title: 'Container PR #421', url: '/p/acme/web/421', fill: '#F6DCAE' },
                    ].map((box) => (
                      <g key={box.title}>
                        <rect x="290" y={box.y} width="220" height="60" rx="6" fill={box.fill} stroke="#0B1322" strokeWidth="2" className="sketch-ink-line" />
                        <text x="308" y={box.y + 26} fill="#0B1322" fontSize="12" fontFamily="JetBrains Mono" fontWeight="600">{box.title}</text>
                        <text x="308" y={box.y + 44} fill="#0B1322" fontSize="10" fontFamily="JetBrains Mono">{box.url}</text>
                      </g>
                    ))}

                    {/* Hand-drawn margin bracket note */}
                    <path d="M530 40 H548 V264 H530" stroke="#0B1322" strokeWidth="1.6" strokeDasharray="4 3" className="sketch-ink-line" />
                    <text x="560" y="148" fill="#0B1322" fontSize="11" fontFamily="JetBrains Mono">Zero branch</text>
                    <text x="560" y="164" fill="#0B1322" fontSize="11" fontFamily="JetBrains Mono">collisions</text>
                  </svg>
                )}

                {activeSketch === 'sleepwake' && (
                  <svg viewBox="0 0 680 310" className="w-full" fill="none">
                    {/* Active Node */}
                    <rect x="44" y="110" width="160" height="76" rx="8" fill="#3DDBB0" stroke="#0B1322" strokeWidth="2" className="sketch-ink-line" />
                    <text x="72" y="145" fill="#0B1322" fontSize="14" fontFamily="Bricolage Grotesque" fontWeight="700">Active Preview</text>
                    <text x="72" y="166" fill="#0B1322" fontSize="11" fontFamily="JetBrains Mono">Serving HTTP</text>

                    {/* Top Arc -> Sleep */}
                    <path d="M160 110 C220 34, 430 34, 490 110" stroke="#0B1322" strokeWidth="2" strokeDasharray="5 3" className="sketch-ink-line" />
                    <text x="245" y="42" fill="#0B1322" fontSize="11" fontFamily="JetBrains Mono">No traffic across idle timeout</text>

                    {/* Sleeping Node */}
                    <rect x="456" y="110" width="176" height="76" rx="8" fill="#F6DCAE" stroke="#0B1322" strokeWidth="2" className="sketch-ink-line" />
                    <text x="484" y="145" fill="#0B1322" fontSize="14" fontFamily="Bricolage Grotesque" fontWeight="700">Sleeping Mode</text>
                    <text x="484" y="166" fill="#0B1322" fontSize="11" fontFamily="JetBrains Mono">Zero active compute</text>

                    {/* Bottom Arc -> Wake */}
                    <path d="M490 186 C430 264, 220 264, 160 186" stroke="#0B1322" strokeWidth="2" className="sketch-ink-line" />
                    <text x="240" y="274" fill="#0B1322" fontSize="11" fontFamily="JetBrains Mono">Incoming request triggers wake-up</text>
                  </svg>
                )}

                {activeSketch === 'wireframe' && (
                  <svg viewBox="0 0 680 310" className="w-full" fill="none">
                    <rect x="28" y="20" width="624" height="270" rx="8" fill="#FFFFFF" stroke="#0B1322" strokeWidth="2" className="sketch-ink-line" />
                    <line x1="28" y1="56" x2="652" y2="56" stroke="#0B1322" strokeWidth="1.6" className="sketch-ink-line" />
                    <text x="48" y="42" fill="#0B1322" fontSize="12" fontFamily="JetBrains Mono" fontWeight="600">Mayfly Dashboard Wireframe · Env Matrix</text>

                    {/* KPI wireframe boxes */}
                    {[48, 200, 352, 504].map((x, idx) => (
                      <g key={x}>
                        <rect x={x} y="74" width="128" height="46" rx="4" fill={idx === 0 ? '#3DDBB0' : '#E6EDF7'} stroke="#0B1322" strokeWidth="1.4" className="sketch-ink-line" />
                        <line x1={x + 12} y1="92" x2={x + 76} y2="92" stroke="#0B1322" strokeWidth="1.4" className="sketch-ink-line" />
                        <line x1={x + 12} y1="106" x2={x + 54} y2="106" stroke="#0B1322" strokeWidth="2" className="sketch-ink-line" />
                      </g>
                    ))}

                    {/* Row wireframes */}
                    {[142, 188, 234].map((y, idx) => (
                      <g key={y}>
                        <rect x="48" y={y} width="584" height="36" rx="4" stroke="#0B1322" strokeWidth="1.4" strokeDasharray={idx === 1 ? '4 3' : undefined} className="sketch-ink-line" />
                        <text x="64" y={y + 22} fill="#0B1322" fontSize="11" fontFamily="JetBrains Mono">
                          {idx === 0
                            ? 'PR #418 · Running · /p/acme/web/418 · $0.05/hr'
                            : idx === 1
                            ? 'PR #415 · Sleeping · URL retained · $0.00/hr'
                            : 'PR #109 · Running · /p/acme/api/109 · $0.05/hr'}
                        </text>
                      </g>
                    ))}
                  </svg>
                )}

                {activeSketch === 'lifecycle' && (
                  <svg viewBox="0 0 680 310" className="w-full" fill="none">
                    {[
                      { x: 24, y: 36, label: '01. GitHub PR', fill: '#B3D4FF' },
                      { x: 184, y: 36, label: '02. Webhook', fill: '#F6DCAE' },
                      { x: 344, y: 36, label: '03. Build', fill: '#3DDBB0' },
                      { x: 504, y: 36, label: '04. Preview URL', fill: '#3DDBB0' },
                      { x: 504, y: 132, label: '05. Review & QA', fill: '#B3D4FF' },
                      { x: 344, y: 132, label: '06. Auto Sleep', fill: '#F6DCAE' },
                      { x: 184, y: 132, label: '07. Auto Wake', fill: '#3DDBB0' },
                      { x: 184, y: 226, label: '08. PR Closed', fill: '#B3D4FF' },
                      { x: 384, y: 226, label: '09. Cleanup', fill: '#F6DCAE' },
                    ].map((node) => (
                      <g key={node.label}>
                        <rect x={node.x} y={node.y} width="140" height="50" rx="5" fill={node.fill} stroke="#0B1322" strokeWidth="1.8" className="sketch-ink-line" />
                        <text x={node.x + 16} y={node.y + 30} fill="#0B1322" fontSize="11" fontFamily="JetBrains Mono" fontWeight="600">
                          {node.label}
                        </text>
                      </g>
                    ))}
                    <path d="M164 61 H184 M324 61 H344 M484 61 H504 M574 86 V132 M504 157 H484 M344 157 H324 M254 182 V226 M324 251 H384" stroke="#0B1322" strokeWidth="1.8" className="sketch-ink-line" />
                  </svg>
                )}
              </div>
            </div>
          </div>
          <SectionTip
            sectionLabel="System Blueprints"
            tone="light"
            className="mt-6"
            tip="Switch between the four hand-drawn schematics on the left or click Replay Ink Sketch to watch the vector stroke-draw animation."
          />
        </div>
      </section>

      {/* ================================================================= */}
      {/* C. INTERACTIVE CONCEPTUAL CONSOLE UI DESIGN (DARK CHARCOAL)       */}
      {/* ================================================================= */}
      <section className="relative snap-start border-t border-white/10 bg-[#0B1322] py-20 text-[#E6EDF7]">
        <AmbientGlow variant="proof" />
        <div className="relative z-10 mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-mono text-xs tracking-wide text-[#3DDBB0]">
                Design concept · sample data
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                A concept for the Mayfly console.
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#E6EDF7]/65">
                An early design, not the shipped screen. The real board, admin and Cost pages are on the{' '}
                <a
                  href={demoLink('/board')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#3DDBB0] underline underline-offset-2 hover:text-[#5FE6C2]"
                >
                  live demo
                </a>
                .
              </p>
            </div>
            <div className="flex items-center gap-2">
              {(['all', 'acme/web-store', 'acme/api-core'] as const).map((repo) => (
                <button
                  key={repo}
                  type="button"
                  onClick={() => setRepoFilter(repo)}
                  className={`rounded-md px-3 py-1.5 font-mono text-xs cursor-pointer whitespace-nowrap shrink-0 ${
                    repoFilter === repo
                      ? 'bg-[#3DDBB0] text-[#0B1322] font-semibold'
                      : 'border border-white/15 bg-[#111C33] text-[#E6EDF7]/75 hover:text-white'
                  }`}
                >
                  {repo === 'all' ? 'All Repos' : repo}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 overflow-hidden rounded-xl border border-white/15 bg-[#111C33]">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#0B1322] px-5 py-3 font-mono text-xs text-[#E6EDF7]/75">
              <span className="inline-flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-[#3DDBB0]" />
                <span>mayfly.example.com/admin</span>
              </span>
              <span className="inline-flex items-center gap-2 text-[#7EB6FF]">
                <GitBranch className="h-3.5 w-3.5" />
                <span>
                  {envs.filter((e) => e.status === 'Running').length} Running ·{' '}
                  {envs.filter((e) => e.status === 'Sleeping').length} Sleeping
                </span>
              </span>
            </div>

            <div className="space-y-3 p-6">
              {filteredEnvs.map((env) => {
                const isRunning = env.status === 'Running';
                return (
                  <div
                    key={env.id}
                    className="flex flex-col justify-between gap-4 rounded-lg border border-white/10 bg-[#0B1322] p-4 lg:flex-row lg:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                        <GitPullRequest className="h-3.5 w-3.5 text-[#7EB6FF]" />
                        <span className="font-semibold text-[#E6EDF7]">
                          {env.repo} #{env.prNumber}
                        </span>
                        <span className="text-[#E6EDF7]/35">·</span>
                        <span className="text-[#E6EDF7]/70">{env.branch}</span>
                        <span className="text-[#E6EDF7]/35">·</span>
                        <span className="text-[#E6EDF7]/45">{env.commitSha}</span>
                      </div>
                      <div className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs text-[#7EB6FF]">
                        <span>{env.previewUrl}</span>
                        <ExternalLink className="h-3 w-3" />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <span className="font-mono text-xs tabular-nums text-[#E6EDF7]/75">
                        {env.cpuUsage} · {env.memoryUsage}
                      </span>
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isRunning ? 'text-[#3DDBB0]' : 'text-[#F0C27A]'
                        }`}
                      >
                        {env.estHourlyCost}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleEnv(env.id)}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs font-semibold cursor-pointer ${
                          isRunning
                            ? 'bg-[#3DDBB0]/15 text-[#3DDBB0] hover:bg-[#3DDBB0]/25'
                            : 'bg-[#F0C27A]/15 text-[#F0C27A] hover:bg-[#F0C27A]/25'
                        }`}
                      >
                        <Power className="h-3 w-3" />
                        <span>{isRunning ? 'Running · Sleep' : 'Sleeping · Wake'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEnvs((prev) => prev.filter((item) => item.id !== env.id))}
                        aria-label={`Destroy preview ${env.prNumber}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-[#E6EDF7]/60 hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {envs.length < INITIAL_SHOWCASE_ENVS.length && (
                <button
                  type="button"
                  onClick={() => setEnvs(INITIAL_SHOWCASE_ENVS)}
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-[#7EB6FF] underline cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Restore Removed Environments</span>
                </button>
              )}
            </div>
          </div>
          <SectionTip
            sectionLabel="Control Plane Prototype"
            tone="dark"
            className="mt-5"
            tip="Filter by repository, toggle any environment between Running and Sleeping to compare hourly compute, or remove and restore preview rows."
          />
        </div>
      </section>
    </div>
  );
}
