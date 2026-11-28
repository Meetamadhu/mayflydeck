import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  GitBranch,
  Github,
  GitPullRequest,
  Globe,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Captions,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { MayflyLogo } from './MayflyLogo';
import { LandingHighlights } from './LandingHighlights';
import { mayflyAudio } from '../audio/mayflyAudioEngine';
import {
  KINETIC_BLADES,
  VIDEO_CHAPTERS,
  VIDEO_DURATION_SEC,
  WORKFLOW_STEPS,
} from '../data/launchVideoData';

interface LaunchVideoStageProps {
  isPlaying: boolean;
  onSetPlaying: (playing: boolean) => void;
  onJumpToDesigns: () => void;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function LaunchVideoStage({
  isPlaying,
  onSetPlaying,
  onJumpToDesigns,
}: LaunchVideoStageProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState<1 | 2 | 3>(1);
  const [showCaptions, setShowCaptions] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);

  const stageWrapRef = useRef<HTMLDivElement>(null);
  const sceneStageRef = useRef<HTMLDivElement>(null);
  const lastFrameRef = useRef<number | null>(null);
  const prevChapterIdRef = useRef<string | null>(null);
  const prevBladeIdxRef = useRef<number>(-1);
  const prevPipelineIdxRef = useRef<number>(-1);
  const prevOpeningCardsRef = useRef<number>(0);
  const prevSleepStateRef = useRef<'active' | 'sleeping' | 'waking'>('active');

  const unlockAudioIfEnabled = async (playChime = false) => {
    const ok = await mayflyAudio.unlock();
    if (ok) {
      const wasLocked = !audioUnlocked;
      setAudioUnlocked(true);
      if (soundEnabled) {
        mayflyAudio.setMuted(false);
        if (isPlaying) mayflyAudio.startAmbient();
        if (playChime && wasLocked) mayflyAudio.playUnlockChime();
      }
    }
    return ok;
  };

  // Continuous 60fps video clock
  useEffect(() => {
    if (!isPlaying) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current !== null) {
        const dt = ((now - lastFrameRef.current) / 1000) * speed;
        setCurrentTime((prev) => {
          const next = prev + dt;
          if (next >= VIDEO_DURATION_SEC) {
            return 0; // Seamless loop like a launch film
          }
          return next;
        });
      }
      lastFrameRef.current = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [isPlaying, speed]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!stageWrapRef.current) return;
    if (!document.fullscreenElement) {
      stageWrapRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // Unlock audio on the first real user gesture (browsers block autoplay sound)
  useEffect(() => {
    if (audioUnlocked || !soundEnabled) return;

    const handleFirstGesture = () => {
      void mayflyAudio.unlock().then((ok) => {
        if (!ok) return;
        setAudioUnlocked(true);
        mayflyAudio.setMuted(false);
        mayflyAudio.playUnlockChime();
        if (isPlaying) mayflyAudio.startAmbient();
      });
    };

    window.addEventListener('pointerdown', handleFirstGesture);
    window.addEventListener('keydown', handleFirstGesture);
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, [soundEnabled, isPlaying, audioUnlocked]);

  // Sync ambient soundscape with play/pause & mute state
  useEffect(() => {
    mayflyAudio.setMuted(!soundEnabled);
    if (soundEnabled && isPlaying && audioUnlocked) {
      mayflyAudio.startAmbient();
    } else {
      mayflyAudio.stopAmbient();
    }
  }, [soundEnabled, isPlaying, audioUnlocked]);

  useEffect(() => {
    return () => {
      mayflyAudio.stopAmbient();
    };
  }, []);

  // Determine current chapter & normalized progress inside that chapter
  const activeChapterIndex = Math.max(
    0,
    VIDEO_CHAPTERS.findIndex((c) => currentTime >= c.startSec && currentTime < c.endSec)
  );
  const activeChapter = VIDEO_CHAPTERS[activeChapterIndex] ?? VIDEO_CHAPTERS[0];
  const chapterProgress = Math.min(
    1,
    Math.max(
      0,
      (currentTime - activeChapter.startSec) / (activeChapter.endSec - activeChapter.startSec)
    )
  );

  // Sub-animations computed smoothly from continuous currentTime
  const activeBladeIndex = Math.min(
    KINETIC_BLADES.length - 1,
    Math.floor(chapterProgress * KINETIC_BLADES.length)
  );
  const activePipelineIdx = Math.min(
    WORKFLOW_STEPS.length - 1,
    Math.floor(chapterProgress * WORKFLOW_STEPS.length)
  );

  // Trigger gentle notification pings & key-moment audio cues during playback
  useEffect(() => {
    if (!isPlaying || !soundEnabled || !audioUnlocked) return;

    // 1. Chapter transition ping + ambient mood filter shift
    if (prevChapterIdRef.current !== activeChapter.id) {
      if (prevChapterIdRef.current !== null) {
        mayflyAudio.playChapterPing(activeChapterIndex);
      }
      mayflyAudio.setAmbientMood(activeChapter.id);
      prevChapterIdRef.current = activeChapter.id;

      if (activeChapter.id === 'closing') {
        mayflyAudio.playResolveChord();
      }

      // Reset sub-trackers on chapter change
      prevBladeIdxRef.current = -1;
      prevPipelineIdxRef.current = -1;
      prevOpeningCardsRef.current = 0;
      prevSleepStateRef.current = 'active';
    }

    // 2. Scene 01: Opening PR preview pills entering
    if (activeChapter.id === 'opening') {
      const visibleCount = [0, 0.18, 0.36].filter((t) => chapterProgress > t).length;
      if (visibleCount > prevOpeningCardsRef.current) {
        mayflyAudio.playPreviewCardPing(visibleCount - 1);
      }
      prevOpeningCardsRef.current = visibleCount;
    }

    // 3. Scene 03: Kinetic blade fan expansion cues
    if (activeChapter.id === 'kinetic-blades') {
      if (activeBladeIndex !== prevBladeIdxRef.current) {
        mayflyAudio.playBladeExpand(activeBladeIndex);
        prevBladeIdxRef.current = activeBladeIndex;
      }
    }

    // 4. Scene 04: 9-step workflow particle ticks
    if (activeChapter.id === 'pipeline-flow') {
      if (activePipelineIdx !== prevPipelineIdxRef.current) {
        mayflyAudio.playPipelineStep(activePipelineIdx);
        prevPipelineIdxRef.current = activePipelineIdx;
      }
    }

    // 5. Scene 05: Sleep & Wake state transition chimes
    if (activeChapter.id === 'sleep-wake') {
      const sleepState: 'active' | 'sleeping' | 'waking' =
        chapterProgress >= 0.72
          ? 'waking'
          : chapterProgress > 0.35
          ? 'sleeping'
          : 'active';

      if (sleepState !== prevSleepStateRef.current) {
        if (sleepState === 'sleeping') {
          mayflyAudio.playSleepCue();
        } else if (sleepState === 'waking') {
          mayflyAudio.playWakeCue();
        }
        prevSleepStateRef.current = sleepState;
      }
    }
  }, [
    isPlaying,
    soundEnabled,
    audioUnlocked,
    activeChapter.id,
    activeChapterIndex,
    chapterProgress,
    activeBladeIndex,
    activePipelineIdx,
  ]);

  // Subtle cross-fade & slide-mask reveal when switching video chapters
  useEffect(() => {
    const el = sceneStageRef.current;
    if (!el) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const tween = gsap.fromTo(
      el,
      {
        opacity: 0,
        scale: 0.985,
      },
      {
        opacity: 1,
        scale: 1,
        duration: 0.42,
        ease: 'power2.out',
        transformOrigin: '50% 50%',
        clearProps: 'transform,opacity',
      }
    );

    return () => {
      tween.kill();
    };
  }, [activeChapter.id]);

  return (
    <section
      id="launch-video"
      data-section-id="launch-video"
      className="bg-[#111214] pt-5 pb-16 text-[#F6F5F1] lg:pt-6 lg:pb-20"
    >
      <div className="mx-auto max-w-[1840px] px-4 sm:px-6 lg:px-8">
        {/* Top Editorial Video Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <p className="font-mono text-xs tracking-wide text-[#B8F25A]">
            Mayfly Product Film · 00:24 Continuous Motion
          </p>
          <h1 className="mt-2 max-w-4xl font-display text-3xl leading-[1.06] font-bold tracking-tight text-[#F6F5F1] sm:text-5xl">
            Every pull request deserves its own environment.
          </h1>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#181A1F] px-2.5 py-1 font-mono text-[11px] text-[#F6F5F1]/70">
              <Github className="h-3 w-3" />
              GitHub-native
            </span>
            {['Auto sleep & wake', 'Cleans up on merge'].map((pill) => (
              <span
                key={pill}
                className="rounded-full border border-white/12 bg-[#181A1F] px-2.5 py-1 font-mono text-[11px] text-[#F6F5F1]/70"
              >
                {pill}
              </span>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <p className="font-display text-sm font-medium text-[#C4B5FD]">
              Preview smarter. Ship faster. Spend less.
            </p>
            <a
              href="#waitlist"
              className="rounded-md bg-[#B8F25A] px-3.5 py-2 text-xs font-semibold text-[#111214] transition-colors hover:bg-[#c8f679] whitespace-nowrap shrink-0"
            >
              Join the waitlist
            </a>
            <button
              type="button"
              onClick={() => {
                void unlockAudioIfEnabled().then((ok) => {
                  if (ok && soundEnabled) mayflyAudio.playUiClick();
                });
                onJumpToDesigns();
              }}
              className="rounded-md border border-white/15 bg-[#181A1F] px-3.5 py-2 text-xs font-medium text-[#F6F5F1] transition-colors hover:border-[#B8F25A]/50 hover:text-[#B8F25A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Inspect Designs &amp; Sketches
            </button>
          </div>
        </div>

        {/* ================================================================= */}
        {/* 16:9 CINEMA VIDEO FRAME                                           */}
        {/* ================================================================= */}
        <div
          ref={stageWrapRef}
          className="overflow-hidden rounded-xl border border-white/15 bg-[#0B0C0E] shadow-2xl"
        >
          <div className="relative aspect-[16/9] min-h-[min(72vh,820px)] w-full overflow-hidden bg-[#0B0C0E]">
            {/* Ambient flowing vector wave ribbon (signature motif from reference video) */}
            <svg
              viewBox="0 0 1440 420"
              className="pointer-events-none absolute right-0 bottom-0 left-0 h-[55%] w-full opacity-35"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d={`M-40 ${260 + Math.sin(currentTime * 0.8) * 18} C 320 ${
                  140 + Math.cos(currentTime * 0.6) * 24
                }, 740 ${340 + Math.sin(currentTime * 0.7) * 22}, 1480 ${
                  190 + Math.cos(currentTime * 0.5) * 18
                }`}
                stroke="#C4B5FD"
                strokeWidth="1.5"
                strokeOpacity="0.45"
              />
              <path
                d={`M-40 ${300 + Math.cos(currentTime * 0.6) * 16} C 420 ${
                  380 + Math.sin(currentTime * 0.5) * 20
                }, 920 ${160 + Math.cos(currentTime * 0.8) * 24}, 1480 ${
                  270 + Math.sin(currentTime * 0.6) * 18
                }`}
                stroke="#93C5FD"
                strokeWidth="1.2"
                strokeOpacity="0.4"
              />
              <path
                d={`M-40 ${340 + Math.sin(currentTime * 0.5) * 14} C 480 ${
                  220 + Math.cos(currentTime * 0.7) * 18
                }, 980 ${360 + Math.sin(currentTime * 0.9) * 16}, 1480 ${
                  240 + Math.cos(currentTime * 0.4) * 14
                }`}
                stroke="#B8F25A"
                strokeWidth="1.4"
                strokeOpacity="0.32"
              />
            </svg>

            {soundEnabled && !audioUnlocked && (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => {
                  void unlockAudioIfEnabled(true);
                }}
                className="absolute top-4 right-4 z-20 inline-flex items-center gap-2 rounded-full border border-[#B8F25A]/40 bg-[#111214]/90 px-3.5 py-2 font-mono text-[11px] text-[#B8F25A] shadow-lg backdrop-blur-sm hover:bg-[#1C1F26] cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Click to enable sound
              </button>
            )}

            {/* Active Scene Container with centered cross-fade */}
            <div ref={sceneStageRef} className="relative flex h-full w-full items-center justify-center">
            {/* SCENE 1 (0-6s): OPENING REVEAL */}
            {activeChapter.id === 'opening' && (
              <div className="relative flex h-full w-full flex-col items-center justify-center p-6 text-center sm:p-12">
                <div
                  className="mb-8 flex items-center justify-center"
                  style={{
                    transform: `scale(${0.92 + Math.min(1, chapterProgress * 2.2) * 0.08})`,
                  }}
                >
                  <MayflyLogo className="h-36 w-36 sm:h-48 sm:w-48 lg:h-56 lg:w-56" tone="dark" />
                </div>

                <p className="font-mono text-xs tracking-widest text-[#B8F25A] uppercase">
                  Mayfly · GitHub Ephemeral Previews
                </p>

                <h2 className="mt-4 max-w-3xl font-display text-2xl leading-[1.06] font-bold tracking-tight text-[#F6F5F1] sm:text-4xl lg:text-5xl">
                  Every pull request deserves its own environment.
                </h2>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-3 font-mono text-xs">
                  {[
                    { pr: 'PR #412', url: 'pr-412.mayfly.app', color: '#93C5FD' },
                    { pr: 'PR #418', url: 'pr-418.mayfly.app', color: '#B8F25A' },
                    { pr: 'PR #421', url: 'pr-421.mayfly.app', color: '#C4B5FD' },
                  ].map((item, idx) => {
                    const visible = chapterProgress > idx * 0.18;
                    return (
                      <div
                        key={item.pr}
                        className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#16181C]/90 px-3.5 py-2 transition-all duration-200"
                        style={{
                          opacity: visible ? 1 : 0,
                          transform: `translateY(${visible ? 0 : 14}px)`,
                        }}
                      >
                        <GitPullRequest className="h-3.5 w-3.5" style={{ color: item.color }} />
                        <span className="text-[#F6F5F1]">{item.pr}</span>
                        <span className="text-[#F6F5F1]/40">→</span>
                        <span style={{ color: item.color }}>{item.url}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SCENE 2 (6-12s): STAGING BOTTLENECK SKETCH */}
            {activeChapter.id === 'problem-sketch' && (
              <div className="relative flex h-full w-full flex-col items-center justify-center p-6 sm:p-12">
                <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-8 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <span className="font-mono text-xs text-[#C4B5FD]">
                      Scene 02 · Architectural Sketch
                    </span>
                    <h2 className="mt-2 font-display text-2xl font-bold text-[#F6F5F1] sm:text-4xl">
                      Always-on shared staging breaks parallel velocity.
                    </h2>
                    <ul className="mt-4 space-y-2 text-xs text-[#F6F5F1]/75 sm:text-sm">
                      <li>· Expensive 24/7 staging clusters</li>
                      <li>· Overlapping branches overwrite test state</li>
                      <li>· Manual deployment &amp; delayed QA feedback</li>
                    </ul>
                  </div>

                  {/* Hand-drawn Sketch SVG */}
                  <div className="rounded-xl border border-white/15 bg-[#F6F5F1] p-5 text-[#111214] md:col-span-7">
                    <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-[#111214]/60">
                      <span>Sketch · staging_collision.svg</span>
                      <span>3 branches → 1 server</span>
                    </div>
                    <svg viewBox="0 0 480 210" className="w-full" fill="none">
                      {/* Drafting grid */}
                      <rect x="0" y="0" width="480" height="210" fill="#F6F5F1" />
                      {/* Branch boxes */}
                      <rect x="18" y="24" width="132" height="36" rx="4" stroke="#111214" strokeWidth="1.8" strokeDasharray="4 2" />
                      <text x="30" y="46" fill="#111214" fontSize="11" fontFamily="JetBrains Mono">PR #391 feat/pay</text>

                      <rect x="18" y="86" width="132" height="36" rx="4" stroke="#111214" strokeWidth="1.8" strokeDasharray="4 2" />
                      <text x="30" y="108" fill="#111214" fontSize="11" fontFamily="JetBrains Mono">PR #394 fix/auth</text>

                      <rect x="18" y="148" width="132" height="36" rx="4" stroke="#111214" strokeWidth="1.8" strokeDasharray="4 2" />
                      <text x="30" y="170" fill="#111214" fontSize="11" fontFamily="JetBrains Mono">PR #398 ui/cart</text>

                      {/* Animated Sketch Arrows */}
                      {[
                        'M154 42 Q235 45, 290 96',
                        'M154 104 Q220 104, 290 104',
                        'M154 166 Q235 162, 290 112',
                      ].map((d, i) => (
                        <path
                          key={d}
                          d={d}
                          stroke="#111214"
                          strokeWidth="1.8"
                          strokeDasharray="240"
                          strokeDashoffset={Math.max(0, 240 - chapterProgress * 400 + i * 30)}
                        />
                      ))}

                      {/* Bottleneck Server Box */}
                      <rect x="296" y="54" width="164" height="102" rx="6" fill="#111214" />
                      <text x="314" y="82" fill="#B8F25A" fontSize="11" fontFamily="JetBrains Mono">staging.internal</text>
                      <text x="314" y="106" fill="#F6F5F1" fontSize="10" fontFamily="JetBrains Mono">
                        {chapterProgress > 0.45 ? 'CONFLICT: QUEUE LOCKED' : '1 shared slot'}
                      </text>
                      <text x="314" y="130" fill="#C4B5FD" fontSize="10" fontFamily="JetBrains Mono">
                        24/7 idle burn
                      </text>
                    </svg>
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 3 (12-20s): KINETIC EXPANDING BLADES (INSPIRED BY REFERENCE VIDEO) */}
            {activeChapter.id === 'kinetic-blades' && (
              <div className="relative flex h-full w-full flex-col items-center justify-center gap-6 p-6 sm:p-10">
                <div className="text-center">
                  <p className="font-display text-xl font-semibold text-[#F6F5F1] sm:text-3xl">
                    Automated previews—from open to close.
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#F6F5F1]/55">
                    Kinetic feature sequence · {KINETIC_BLADES[activeBladeIndex].label}
                  </p>
                </div>

                {/* Fanning / Expanding Glass Blades Row */}
                <div className="mx-auto flex h-[68%] w-full max-w-5xl items-stretch justify-center gap-2.5 sm:gap-3.5">
                  {KINETIC_BLADES.map((blade, idx) => {
                    const isExpanded = idx === activeBladeIndex;
                    return (
                      <div
                        key={blade.id}
                        className="relative flex flex-col justify-between overflow-hidden rounded-xl border transition-all duration-200 ease-out"
                        style={{
                          flex: isExpanded ? 3.8 : 1,
                          borderColor: isExpanded
                            ? blade.accentHex
                            : 'rgba(255,255,255,0.12)',
                          background: isExpanded
                            ? 'linear-gradient(165deg, rgba(28,31,38,0.95) 0%, rgba(15,17,21,0.98) 100%)'
                            : 'linear-gradient(180deg, rgba(24,26,31,0.85) 0%, rgba(14,15,18,0.9) 100%)',
                          transform: isExpanded
                            ? 'perspective(900px) rotateY(0deg) translateY(-4px)'
                            : `perspective(900px) rotateY(${idx < activeBladeIndex ? 8 : -8}deg)`,
                        }}
                      >
                        <div className="p-3.5 sm:p-5">
                          <div className="flex items-center justify-between font-mono text-[11px]">
                            <span style={{ color: blade.accentHex }}>{blade.num}</span>
                            {isExpanded && (
                              <span className="text-[#F6F5F1]/60">{blade.spec}</span>
                            )}
                          </div>
                          <h3
                            className={`mt-2 font-display font-semibold text-[#F6F5F1] ${
                              isExpanded ? 'text-lg sm:text-2xl' : 'text-xs sm:text-sm'
                            }`}
                          >
                            {blade.label}
                          </h3>
                          {isExpanded && (
                            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#F6F5F1]/75 sm:text-sm">
                              {blade.summary}
                            </p>
                          )}
                        </div>

                        {/* Inner Technical Wireframe Preview */}
                        <div className="p-3.5 pt-0 sm:p-5 sm:pt-0">
                          {isExpanded ? (
                            <div className="rounded-lg border border-white/10 bg-[#0B0C0E]/90 p-3 font-mono text-[11px]">
                              <div className="flex items-center justify-between text-[#F6F5F1]/65">
                                <span>{blade.headline}</span>
                                <span
                                  className="h-2 w-6 rounded-xs"
                                  style={{ backgroundColor: blade.accentHex }}
                                />
                              </div>
                            </div>
                          ) : (
                            <div
                              className="h-1.5 w-full rounded-full opacity-55"
                              style={{ backgroundColor: blade.accentHex }}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SCENE 4 (20-27s): 9-STEP GITHUB WORKFLOW */}
            {activeChapter.id === 'pipeline-flow' && (
              <div className="relative flex h-full w-full flex-col items-center justify-center p-6 sm:p-12">
                <div className="mx-auto w-full max-w-5xl">
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <span className="font-mono text-xs text-[#B8F25A]">
                        Scene 04 · End-to-End Lifecycle
                      </span>
                      <h2 className="mt-1 font-display text-2xl font-bold text-[#F6F5F1] sm:text-3xl">
                        From pull request to automated cleanup.
                      </h2>
                    </div>
                    <span className="font-mono text-xs text-[#C4B5FD]">
                      Step {WORKFLOW_STEPS[activePipelineIdx].index} / 09
                    </span>
                  </div>

                  {/* Animated Particle Wire */}
                  <svg viewBox="0 0 900 32" className="mb-4 h-7 w-full" fill="none">
                    <line x1="20" y1="16" x2="880" y2="16" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
                    <line
                      x1="20"
                      y1="16"
                      x2={20 + (activePipelineIdx / 8) * 860}
                      y2="16"
                      stroke="#B8F25A"
                      strokeWidth="2.5"
                    />
                    <circle cx={20 + (activePipelineIdx / 8) * 860} cy="16" r="6" fill="#B8F25A" />
                  </svg>

                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-9">
                    {WORKFLOW_STEPS.map((st, idx) => {
                      const active = idx === activePipelineIdx;
                      return (
                        <div
                          key={st.id}
                          className={`rounded-lg border p-2.5 transition-all ${
                            active
                              ? 'border-[#B8F25A] bg-[#1C2026]'
                              : 'border-white/10 bg-[#14161A]/80 opacity-65'
                          }`}
                        >
                          <span className="font-mono text-[10px] text-[#B8F25A]">{st.index}</span>
                          <p className="mt-1 font-display text-[11px] font-semibold text-[#F6F5F1]">
                            {st.shortTitle}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-5 rounded-xl border border-white/12 bg-[#16181C] p-4 font-mono text-xs">
                    <span className="text-[#93C5FD]">
                      {WORKFLOW_STEPS[activePipelineIdx].label}
                    </span>
                    <p className="mt-1 text-[#F6F5F1]/80">
                      {WORKFLOW_STEPS[activePipelineIdx].payloadSnippet}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 5 (27-33s): SLEEP & WAKE ENGINE */}
            {activeChapter.id === 'sleep-wake' && (
              <div className="relative flex h-full w-full flex-col items-center justify-center p-6 sm:p-12">
                <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-8 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <span className="font-mono text-xs text-[#C4B5FD]">
                      Scene 05 · Intelligent Resource Management
                    </span>
                    <h2 className="mt-2 font-display text-2xl font-bold text-[#F6F5F1] sm:text-4xl">
                      Automatic sleep when idle. Wake on demand.
                    </h2>
                    <div className="mt-5 flex items-center gap-3 font-mono text-xs">
                      <span className="inline-flex items-center gap-1.5 rounded bg-[#181A1F] px-3 py-1.5 text-[#C4B5FD]">
                        <Moon className="h-3.5 w-3.5" />
                        <span>{chapterProgress > 0.35 && chapterProgress < 0.72 ? 'State: Sleeping' : 'State: Active'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded bg-[#181A1F] px-3 py-1.5 text-[#B8F25A]">
                        <Zap className="h-3.5 w-3.5" />
                        <span>{chapterProgress >= 0.72 ? 'Request Waking' : 'HTTPS Ready'}</span>
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/12 bg-[#16181C] p-5 md:col-span-7">
                    <svg viewBox="0 0 480 160" className="w-full" fill="none">
                      <line x1="0" y1="130" x2="480" y2="130" stroke="rgba(255,255,255,0.12)" />
                      <path
                        d="M 10 42 L 130 42 L 170 128 L 320 128 L 350 42 L 470 42"
                        stroke="#B8F25A"
                        strokeWidth="3"
                        strokeDasharray="620"
                        strokeDashoffset={Math.max(0, 620 - chapterProgress * 700)}
                      />
                      <circle
                        cx={10 + chapterProgress * 450}
                        cy={
                          chapterProgress < 0.3
                            ? 42
                            : chapterProgress < 0.7
                            ? 128
                            : 42
                        }
                        r="7"
                        fill="#C4B5FD"
                      />
                    </svg>
                    <p className="mt-2 font-mono text-[11px] text-[#F6F5F1]/60">
                      Inactive containers pause compute and resume automatically upon incoming HTTP traffic.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 6 (33-38s): CONTROL PLANE UI ZOOM */}
            {activeChapter.id === 'console-ui' && (
              <div className="relative flex h-full w-full flex-col items-center justify-center p-6 sm:p-10">
                <div
                  className="mx-auto w-full max-w-4xl rounded-xl border border-white/15 bg-[#16181C] p-5 transition-transform duration-200"
                  style={{
                    transform: `scale(${0.94 + chapterProgress * 0.06})`,
                  }}
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-xs">
                    <span className="inline-flex items-center gap-2 text-[#B8F25A]">
                      <Globe className="h-3.5 w-3.5" />
                      <span>app.mayfly.dev/acme</span>
                    </span>
                    <span className="inline-flex items-center gap-2 text-[#93C5FD]">
                      <GitBranch className="h-3.5 w-3.5" />
                      <span>2 Active · 2 Sleeping</span>
                    </span>
                  </div>
                  <div className="mt-4 space-y-2.5 font-mono text-xs">
                    {[
                      { pr: '#418 feat/checkout-rework', state: 'Running', cost: '$0.05/hr', color: '#B8F25A' },
                      { pr: '#415 fix/cart-discount', state: 'Sleeping', cost: '$0.00/hr', color: '#C4B5FD' },
                      { pr: '#109 feat/webhook-retries', state: 'Running', cost: '$0.05/hr', color: '#B8F25A' },
                    ].map((row) => (
                      <div
                        key={row.pr}
                        className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0B0C0E] px-4 py-2.5"
                      >
                        <span className="text-[#F6F5F1]">{row.pr}</span>
                        <div className="flex items-center gap-4">
                          <span style={{ color: row.color }}>{row.state}</span>
                          <span className="tabular-nums text-[#F6F5F1]/65">{row.cost}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 7 (38-43s): INFRASTRUCTURE COST SAVINGS */}
            {activeChapter.id === 'economics' && (
              <div className="relative flex h-full w-full flex-col items-center justify-center p-6 sm:p-12">
                <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-8 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <span className="font-mono text-xs text-[#B8F25A]">
                      Scene 07 · Illustrative Cost Comparison
                    </span>
                    <p className="mt-2 font-display text-6xl font-bold tabular-nums text-[#B8F25A]">
                      80%
                    </p>
                    <p className="mt-1 font-display text-xl font-semibold text-[#F6F5F1]">
                      Potential running-compute savings
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-[#F6F5F1]/65">
                      Illustrative 10-environment scenario at $0.05/hr assuming 20% active usage
                      over a 30-day month (excludes other infrastructure expenses).
                    </p>
                  </div>
                  <div className="space-y-5 rounded-xl border border-white/12 bg-[#16181C] p-6 md:col-span-7">
                    <div>
                      <div className="flex justify-between font-mono text-xs">
                        <span>Traditional Always-On Staging</span>
                        <span className="tabular-nums">$360 / mo</span>
                      </div>
                      <div className="mt-2 h-6 w-full rounded bg-white/10">
                        <div
                          className="h-full rounded bg-[#C4B5FD] transition-all duration-200"
                          style={{ width: `${Math.min(100, chapterProgress * 140)}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between font-mono text-xs">
                        <span>Mayfly Estimated Running Compute (20% active)</span>
                        <span className="tabular-nums text-[#B8F25A]">$72 / mo</span>
                      </div>
                      <div className="mt-2 h-6 w-full rounded bg-white/10">
                        <div
                          className="h-full rounded bg-[#B8F25A] transition-all duration-200"
                          style={{ width: `${Math.min(20, chapterProgress * 45)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 8 (43-48s): CLOSING BRAND REVEAL */}
            {activeChapter.id === 'closing' && (
              <div className="relative flex h-full w-full flex-col items-center justify-center p-6 text-center sm:p-12">
                <MayflyLogo className="mb-8 h-32 w-32 sm:h-44 sm:w-44 lg:h-52 lg:w-52" tone="dark" />
                <h2 className="font-display text-3xl leading-tight font-bold tracking-tight text-[#F6F5F1] sm:text-5xl lg:text-6xl">
                  Build. Preview. <span className="text-[#B8F25A]">Sleep. Repeat.</span>
                </h2>
                <p className="mt-4 font-display text-lg font-medium text-[#C4B5FD] sm:text-2xl">
                  Preview smarter. Ship faster. Spend less.
                </p>
              </div>
            )}
            </div>
          </div>

          {/* Synchronized Video Captions Strip (Optional Toggle) */}
          {showCaptions && (
            <div className="border-t border-white/10 bg-[#14161A] px-5 py-2.5 text-center text-xs text-[#F6F5F1]/85 sm:text-sm">
              {activeChapter.caption}
            </div>
          )}

          {/* Video Transport & Chapter Scrubber Bar */}
          <div className="border-t border-white/10 bg-[#111214] px-4 py-3 sm:px-6">
            {/* Segmented Chapter Scrubber */}
            <div className="mb-3 grid grid-cols-8 gap-1">
              {VIDEO_CHAPTERS.map((chap) => {
                const dur = chap.endSec - chap.startSec;
                const fill =
                  currentTime >= chap.endSec
                    ? 100
                    : currentTime <= chap.startSec
                    ? 0
                    : ((currentTime - chap.startSec) / dur) * 100;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => {
                      void unlockAudioIfEnabled().then((ok) => {
                        if (ok && soundEnabled) mayflyAudio.playUiClick();
                      });
                      setCurrentTime(chap.startSec + 0.05);
                    }}
                    title={`${chap.index}. ${chap.title}`}
                    aria-label={`Jump to ${chap.title}`}
                    className="group relative h-2 overflow-hidden rounded-full bg-white/12 cursor-pointer"
                  >
                    <div
                      className="h-full bg-[#B8F25A] transition-none"
                      style={{ width: `${fill}%` }}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const nextPlaying = !isPlaying;
                    void unlockAudioIfEnabled().then((ok) => {
                      if (ok && soundEnabled) mayflyAudio.playPlayToggle(nextPlaying);
                    });
                    onSetPlaying(nextPlaying);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#B8F25A] px-3 text-xs font-semibold text-[#111214] hover:bg-[#c8f679] cursor-pointer"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void unlockAudioIfEnabled().then((ok) => {
                      if (ok && soundEnabled) mayflyAudio.playUiClick();
                    });
                    setCurrentTime(0);
                    onSetPlaying(true);
                  }}
                  aria-label="Restart video"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 text-[#F6F5F1]/80 hover:bg-white/10 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>

                <span className="ml-2 font-mono text-xs tabular-nums text-[#F6F5F1]/75">
                  {formatTime(currentTime)} / {formatTime(VIDEO_DURATION_SEC)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-mute-toggle="true"
                  onClick={() => {
                    const nextSound = !soundEnabled;
                    setSoundEnabled(nextSound);
                    if (nextSound) {
                      void mayflyAudio.unlock().then((ok) => {
                        if (ok) {
                          setAudioUnlocked(true);
                          mayflyAudio.setMuted(false);
                          mayflyAudio.playUnlockChime();
                          if (isPlaying) {
                            mayflyAudio.startAmbient();
                          }
                        }
                      });
                    } else {
                      mayflyAudio.setMuted(true);
                      mayflyAudio.stopAmbient();
                    }
                  }}
                  aria-label={soundEnabled ? 'Mute soundscape' : 'Enable soundscape'}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs cursor-pointer ${
                    soundEnabled
                      ? 'border-[#C4B5FD]/50 bg-[#C4B5FD]/15 text-[#C4B5FD]'
                      : 'border-white/15 text-[#F6F5F1]/65 hover:text-white'
                  }`}
                >
                  {soundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline">
                    {soundEnabled ? (audioUnlocked ? 'Sound On' : 'Click for sound') : 'Muted'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void unlockAudioIfEnabled().then((ok) => {
                      if (ok && soundEnabled) mayflyAudio.playUiClick();
                    });
                    setSpeed((s) => (s === 1 ? 2 : s === 2 ? 3 : 1));
                  }}
                  className="rounded-md border border-white/15 px-2.5 py-1 font-mono text-xs text-[#F6F5F1]/80 hover:bg-white/10 cursor-pointer"
                >
                  {speed}x
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void unlockAudioIfEnabled().then((ok) => {
                      if (ok && soundEnabled) mayflyAudio.playUiClick();
                    });
                    setShowCaptions((c) => !c);
                  }}
                  aria-label="Toggle captions"
                  className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs cursor-pointer ${
                    showCaptions
                      ? 'border-[#B8F25A]/50 bg-[#B8F25A]/15 text-[#B8F25A]'
                      : 'border-white/15 text-[#F6F5F1]/70'
                  }`}
                >
                  <Captions className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Captions</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void unlockAudioIfEnabled().then((ok) => {
                      if (ok && soundEnabled) mayflyAudio.playUiClick();
                    });
                    toggleFullscreen();
                  }}
                  aria-label="Toggle fullscreen"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 text-[#F6F5F1]/80 hover:bg-white/10 cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Chapter Quick-Jump Strip */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {VIDEO_CHAPTERS.map((chap) => {
            const isCurrent = chap.id === activeChapter.id;
            return (
              <button
                key={chap.id}
                type="button"
                onClick={() => {
                  void unlockAudioIfEnabled().then((ok) => {
                    if (ok && soundEnabled) mayflyAudio.playUiClick();
                  });
                  setCurrentTime(chap.startSec + 0.05);
                }}
                className={`rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                  isCurrent
                    ? 'border-[#B8F25A] bg-[#181A1F]'
                    : 'border-white/10 bg-[#14161A] hover:border-white/25'
                }`}
              >
                <span className="font-mono text-[10px] tabular-nums text-[#B8F25A]">
                  {formatTime(chap.startSec)}
                </span>
                <p className="mt-0.5 truncate font-display text-xs font-semibold text-[#F6F5F1]">
                  {chap.title}
                </p>
              </button>
            );
          })}
        </div>

        <LandingHighlights />
      </div>
    </section>
  );
}
