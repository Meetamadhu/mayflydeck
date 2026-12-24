import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  GitBranch,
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
import { AmbientGlow } from './AmbientGlow';
import { mayflyAudio } from '../audio/mayflyAudioEngine';
import {
  FILM_AUDIO_SRC,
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
  const [speed, setSpeed] = useState<1 | 1.5>(1);
  const [showCaptions, setShowCaptions] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  // Browsers only allow sound after a click, so the film opens silent with a "Play with sound" button.
  const [soundOn, setSoundOn] = useState(false);
  const [soundPromptOpen, setSoundPromptOpen] = useState(true);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  // Height of the opening's words, so the logo can start centred and glide up above them.
  const [introTextHeight, setIntroTextHeight] = useState(0);
  const introObserverRef = useRef<ResizeObserver | null>(null);
  const introTextRef = useCallback((el: HTMLDivElement | null) => {
    introObserverRef.current?.disconnect();
    introObserverRef.current = null;
    if (!el) return;
    const measure = () => setIntroTextHeight(el.offsetHeight);
    measure();
    introObserverRef.current = new ResizeObserver(measure);
    introObserverRef.current.observe(el);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const stageWrapRef = useRef<HTMLDivElement>(null);
  const sceneStageRef = useRef<HTMLDivElement>(null);
  const prevChapterIdRef = useRef<string | null>(null);
  const prevBladeIdxRef = useRef<number>(-1);
  const prevPipelineIdxRef = useRef<number>(-1);
  const prevOpeningCardsRef = useRef<number>(0);
  const prevSleepStateRef = useRef<'active' | 'sleeping' | 'waking'>('active');

  const audioRef = useRef<HTMLAudioElement>(null);
  const timeRef = useRef(0);

  // The film (and its narration) waits while it is scrolled away or the tab is hidden.
  const running = isPlaying && inView && pageVisible;

  const seekTo = (sec: number) => {
    timeRef.current = sec;
    setCurrentTime(sec);
    if (audioRef.current) audioRef.current.currentTime = sec;
  };

  // Must be called straight from a click: phones refuse to start sound any later than that.
  const turnSoundOn = () => {
    setSoundPromptOpen(false);
    setSoundOn(true);
    mayflyAudio.setMuted(false);
    void mayflyAudio.unlock();
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = timeRef.current;
    audio.play().catch((err: DOMException) => {
      if (err.name === 'NotAllowedError') setSoundOn(false);
    });
  };

  const turnSoundOff = () => {
    setSoundPromptOpen(false);
    setSoundOn(false);
    mayflyAudio.setMuted(true);
  };

  const playWithSound = () => {
    seekTo(0);
    turnSoundOn();
    onSetPlaying(true);
  };

  const clickSound = () => {
    if (soundOn) mayflyAudio.playUiClick();
  };

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    const el = stageWrapRef.current;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.25,
    });
    if (el) observer.observe(el);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      observer.disconnect();
    };
  }, []);

  // Start and stop the narration with the film.
  useEffect(() => {
    if (running && timeRef.current >= VIDEO_DURATION_SEC - 0.05) seekTo(0); // Play after the end starts over

    const audio = audioRef.current;
    if (!audio) return;
    if (!running || !soundOn) {
      audio.pause();
      return;
    }
    audio.playbackRate = speed;
    if (Math.abs(audio.currentTime - timeRef.current) > 0.15) audio.currentTime = timeRef.current;
    audio.play().catch((err: DOMException) => {
      if (err.name === 'NotAllowedError') setSoundOn(false);
    });
  }, [running, soundOn, speed]);

  // Film clock. With sound on, the picture follows the narration so the two can't drift apart.
  useEffect(() => {
    if (!running) return;

    let rafId = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = last === null ? 0 : ((now - last) / 1000) * speed;
      last = now;

      const audio = audioRef.current;
      const narration = soundOn && audio && !audio.error ? audio : null;
      if (narration && !narration.ended && (narration.seeking || narration.readyState < 3)) return; // still loading

      let next = timeRef.current + dt;
      if (narration && !narration.paused && Math.abs(narration.currentTime - next) > 0.12) {
        next = narration.currentTime;
      }
      if (next >= VIDEO_DURATION_SEC) {
        if (soundOn) {
          // Told once with sound, the film rests on its last frame. Silent, it loops.
          next = VIDEO_DURATION_SEC - 0.01;
          onSetPlaying(false);
        } else {
          next = 0;
        }
      }
      timeRef.current = next;
      setCurrentTime(next);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [running, speed, soundOn, onSetPlaying]);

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

  // Opening: the logo draws itself, then the title, tagline and button arrive in turn.
  // With reduced motion everything is shown at once.
  const introProgress = reducedMotion ? 1 : chapterProgress;
  const introAt = (from: number, to: number) =>
    Math.min(1, Math.max(0, (introProgress - from) / (to - from)));
  const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
  const revealStyle = (t: number) => ({
    opacity: t,
    transform: `translateY(${(1 - t) * 14}px)`,
  });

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
    if (!running || !soundOn) return;

    // 1. Chapter transition ping
    if (prevChapterIdRef.current !== activeChapter.id) {
      if (prevChapterIdRef.current !== null) {
        mayflyAudio.playChapterPing(activeChapterIndex);
      }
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
      const visibleCount = [0.56, 0.65, 0.71].filter((t) => chapterProgress > t).length;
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
    running,
    soundOn,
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
        y: 10,
        clipPath: 'inset(0% 0% 6% 0%)',
      },
      {
        opacity: 1,
        y: 0,
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.36,
        ease: 'power3.out',
        clearProps: 'transform,opacity,clipPath',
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
      className="relative snap-start bg-[#0B1322] pt-8 pb-16 text-[#E6EDF7] lg:pt-12 lg:pb-24"
    >
      <AmbientGlow variant="hero" />
      <div className="relative z-10 mx-auto max-w-[1360px] px-6 lg:px-10">
        <h1 className="sr-only">Mayfly: every pull request deserves its own environment.</h1>
        {/* ================================================================= */}
        {/* 16:9 CINEMA VIDEO FRAME                                           */}
        {/* ================================================================= */}
        <div
          ref={stageWrapRef}
          className="overflow-hidden rounded-2xl border border-white/15 bg-[#08101D] shadow-2xl"
        >
          <div className="relative h-[calc(56.25vw-150px)] max-h-[560px] min-h-[220px] w-full overflow-hidden bg-[#08101D]">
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
                stroke="#F0C27A"
                strokeWidth="1.5"
                strokeOpacity="0.45"
              />
              <path
                d={`M-40 ${300 + Math.cos(currentTime * 0.6) * 16} C 420 ${
                  380 + Math.sin(currentTime * 0.5) * 20
                }, 920 ${160 + Math.cos(currentTime * 0.8) * 24}, 1480 ${
                  270 + Math.sin(currentTime * 0.6) * 18
                }`}
                stroke="#7EB6FF"
                strokeWidth="1.2"
                strokeOpacity="0.4"
              />
              <path
                d={`M-40 ${340 + Math.sin(currentTime * 0.5) * 14} C 480 ${
                  220 + Math.cos(currentTime * 0.7) * 18
                }, 980 ${360 + Math.sin(currentTime * 0.9) * 16}, 1480 ${
                  240 + Math.cos(currentTime * 0.4) * 14
                }`}
                stroke="#3DDBB0"
                strokeWidth="1.4"
                strokeOpacity="0.32"
              />
            </svg>

            <audio ref={audioRef} src={FILM_AUDIO_SRC} preload="metadata" />

            {soundPromptOpen && (
              <button
                type="button"
                onClick={playWithSound}
                className="absolute top-4 right-4 z-20 hidden items-center gap-1.5 rounded-full bg-[#3DDBB0] px-4 py-2 text-xs font-semibold text-[#0B1322] shadow-lg transition-colors hover:bg-[#5FE6C2] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6EDF7] sm:inline-flex"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Play with sound</span>
              </button>
            )}

            {/* Active Scene Container with Slide-Mask & Cross-Fade */}
            <div ref={sceneStageRef} className="relative h-full w-full">
            {/* SCENE 1 (0-6s): OPENING REVEAL */}
            {activeChapter.id === 'opening' && (
              <div className="relative flex h-full flex-col items-center justify-center p-4 text-center sm:p-12">
                {/*
                  The logo starts in the middle of the frame and draws itself, pops when the dots land, sends out
                  one mint ring, glides up as the words arrive, then keeps gently breathing while the scene plays.
                */}
                <div
                  className="relative"
                  style={{
                    transform: `translateY(${
                      (1 - easeOut(introAt(0.44, 0.58))) * (introTextHeight / 2) +
                      (introAt(0, 0.4) >= 1 && !reducedMotion ? Math.sin(currentTime * 1.8) * 3 : 0)
                    }px) scale(${1 + 0.12 * Math.sin(Math.PI * introAt(0.26, 0.4))})`,
                  }}
                >
                  {/* Soft mint glow that fades in with the dots and then breathes */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[-45%] rounded-full"
                    style={{
                      background: 'radial-gradient(circle, rgba(61,219,176,0.28) 0%, rgba(61,219,176,0) 62%)',
                      opacity:
                        introAt(0.24, 0.4) *
                        (reducedMotion ? 0.8 : 0.65 + 0.35 * Math.sin(currentTime * 2.2)),
                    }}
                  />
                  {/* One ring that ripples out when the logo is complete */}
                  {!reducedMotion && introAt(0.34, 0.46) > 0 && introAt(0.34, 0.46) < 1 && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-[30%] border-2 border-[#3DDBB0]"
                      style={{
                        transform: `scale(${1 + easeOut(introAt(0.34, 0.46)) * 0.6})`,
                        opacity: 0.7 * (1 - introAt(0.34, 0.46)),
                      }}
                    />
                  )}
                  <MayflyLogo
                    className="relative h-16 w-16 sm:h-32 sm:w-32 lg:h-40 lg:w-40"
                    tone="dark"
                    draw={introAt(0, 0.4)}
                    pulse={reducedMotion ? undefined : currentTime}
                  />
                </div>

                <div ref={introTextRef} className="flex flex-col items-center">

                <p
                  className="mt-4 hidden font-mono text-xs tracking-wide text-[#3DDBB0] sm:mt-6 sm:block"
                  style={revealStyle(introAt(0.52, 0.6))}
                >
                  Mayfly in 48 seconds
                </p>

                <h2
                  className="mt-1.5 max-w-3xl font-display text-base leading-[1.06] font-bold tracking-tight text-[#E6EDF7] sm:mt-3 sm:text-4xl lg:text-5xl"
                  style={revealStyle(introAt(0.56, 0.67))}
                >
                  Every pull request deserves its own environment.
                </h2>

                <p
                  className="mt-1 font-display text-xs font-medium text-[#F0C27A] sm:mt-4 sm:text-lg"
                  style={revealStyle(introAt(0.65, 0.73))}
                >
                  Preview smarter. Ship faster. Spend less.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    clickSound();
                    onJumpToDesigns();
                  }}
                  tabIndex={introAt(0.71, 0.8) > 0.5 ? 0 : -1}
                  className="mt-2 rounded-md border border-white/15 bg-[#13203A] px-3 py-1 text-[11px] font-medium text-[#E6EDF7] transition-colors hover:border-[#3DDBB0]/50 hover:text-[#3DDBB0] whitespace-nowrap cursor-pointer sm:mt-6 sm:px-3.5 sm:py-2 sm:text-xs"
                  style={revealStyle(introAt(0.71, 0.8))}
                >
                  See how it works
                </button>
                </div>
              </div>
            )}

            {/* SCENE 2 (6-12s): STAGING BOTTLENECK SKETCH */}
            {activeChapter.id === 'problem-sketch' && (
              <div className="relative flex h-full flex-col justify-center p-6 sm:p-12">
                <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-8 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <span className="font-mono text-xs text-[#F0C27A]">
                      The problem
                    </span>
                    <h2 className="mt-2 font-display text-2xl font-bold text-[#E6EDF7] sm:text-4xl">
                      Always-on shared staging breaks parallel velocity.
                    </h2>
                    <ul className="mt-4 space-y-2 text-xs text-[#E6EDF7]/75 sm:text-sm">
                      <li>· Expensive 24/7 staging clusters</li>
                      <li>· Overlapping branches overwrite test state</li>
                      <li>· Manual deployment &amp; delayed QA feedback</li>
                    </ul>
                  </div>

                  {/* Hand-drawn Sketch SVG */}
                  <div className="rounded-xl border border-white/15 bg-[#E6EDF7] p-5 text-[#0B1322] md:col-span-7">
                    <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-[#0B1322]/60">
                      <span>Sketch · staging_collision.svg</span>
                      <span>3 branches → 1 server</span>
                    </div>
                    <svg viewBox="0 0 480 210" className="w-full" fill="none">
                      {/* Drafting grid */}
                      <rect x="0" y="0" width="480" height="210" fill="#E6EDF7" />
                      {/* Branch boxes */}
                      <rect x="18" y="24" width="132" height="36" rx="4" stroke="#0B1322" strokeWidth="1.8" strokeDasharray="4 2" />
                      <text x="30" y="46" fill="#0B1322" fontSize="11" fontFamily="IBM Plex Mono">PR #391 feat/pay</text>

                      <rect x="18" y="86" width="132" height="36" rx="4" stroke="#0B1322" strokeWidth="1.8" strokeDasharray="4 2" />
                      <text x="30" y="108" fill="#0B1322" fontSize="11" fontFamily="IBM Plex Mono">PR #394 fix/auth</text>

                      <rect x="18" y="148" width="132" height="36" rx="4" stroke="#0B1322" strokeWidth="1.8" strokeDasharray="4 2" />
                      <text x="30" y="170" fill="#0B1322" fontSize="11" fontFamily="IBM Plex Mono">PR #398 ui/cart</text>

                      {/* Animated Sketch Arrows */}
                      {[
                        'M154 42 Q235 45, 290 96',
                        'M154 104 Q220 104, 290 104',
                        'M154 166 Q235 162, 290 112',
                      ].map((d, i) => (
                        <path
                          key={d}
                          d={d}
                          stroke="#0B1322"
                          strokeWidth="1.8"
                          strokeDasharray="240"
                          strokeDashoffset={Math.max(0, 240 - chapterProgress * 400 + i * 30)}
                        />
                      ))}

                      {/* Bottleneck Server Box */}
                      <rect x="296" y="54" width="164" height="102" rx="6" fill="#0B1322" />
                      <text x="314" y="82" fill="#3DDBB0" fontSize="11" fontFamily="IBM Plex Mono">staging.internal</text>
                      <text x="314" y="106" fill="#E6EDF7" fontSize="10" fontFamily="IBM Plex Mono">
                        {chapterProgress > 0.45 ? 'CONFLICT: QUEUE LOCKED' : '1 shared slot'}
                      </text>
                      <text x="314" y="130" fill="#F0C27A" fontSize="10" fontFamily="IBM Plex Mono">
                        24/7 idle burn
                      </text>
                    </svg>
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 3 (12-20s): KINETIC EXPANDING BLADES (INSPIRED BY REFERENCE VIDEO) */}
            {activeChapter.id === 'kinetic-blades' && (
              <div className="relative flex h-full flex-col justify-between p-6 sm:p-10">
                <div className="text-center">
                  <p className="font-display text-xl font-semibold text-[#E6EDF7] sm:text-3xl">
                    Automated previews—from open to close.
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#E6EDF7]/55">
                    Kinetic feature sequence · {KINETIC_BLADES[activeBladeIndex].label}
                  </p>
                </div>

                {/* Fanning / Expanding Glass Blades Row */}
                <div className="mx-auto flex h-[68%] w-full max-w-5xl items-stretch gap-2.5 sm:gap-3.5">
                  {KINETIC_BLADES.map((blade, idx) => {
                    const isExpanded = idx === activeBladeIndex;
                    return (
                      <div
                        key={blade.id}
                        className="relative flex flex-col justify-between overflow-hidden rounded-xl border transition-all duration-500 ease-out"
                        style={{
                          flex: isExpanded ? 3.8 : 1,
                          borderColor: isExpanded
                            ? blade.accentHex
                            : 'rgba(255,255,255,0.12)',
                          background: isExpanded
                            ? 'linear-gradient(165deg, rgba(22,34,59,0.95) 0%, rgba(8,16,29,0.98) 100%)'
                            : 'linear-gradient(180deg, rgba(19,32,58,0.85) 0%, rgba(11,19,34,0.9) 100%)',
                          transform: isExpanded
                            ? 'perspective(900px) rotateY(0deg) translateY(-4px)'
                            : `perspective(900px) rotateY(${idx < activeBladeIndex ? 8 : -8}deg)`,
                        }}
                      >
                        <div className="p-3.5 sm:p-5">
                          <div className="flex items-center justify-between font-mono text-[11px]">
                            <span style={{ color: blade.accentHex }}>{blade.num}</span>
                            {isExpanded && (
                              <span className="text-[#E6EDF7]/60">{blade.spec}</span>
                            )}
                          </div>
                          <h3
                            className={`mt-2 font-display font-semibold text-[#E6EDF7] ${
                              isExpanded ? 'text-lg sm:text-2xl' : 'text-xs sm:text-sm'
                            }`}
                          >
                            {blade.label}
                          </h3>
                          {isExpanded && (
                            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#E6EDF7]/75 sm:text-sm">
                              {blade.summary}
                            </p>
                          )}
                        </div>

                        {/* Inner Technical Wireframe Preview */}
                        <div className="p-3.5 pt-0 sm:p-5 sm:pt-0">
                          {isExpanded ? (
                            <div className="rounded-lg border border-white/10 bg-[#08101D]/90 p-3 font-mono text-[11px]">
                              <div className="flex items-center justify-between text-[#E6EDF7]/65">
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
              <div className="relative flex h-full flex-col justify-center p-6 sm:p-12">
                <div className="mx-auto w-full max-w-5xl">
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <span className="font-mono text-xs text-[#3DDBB0]">
                        How it works
                      </span>
                      <h2 className="mt-1 font-display text-2xl font-bold text-[#E6EDF7] sm:text-3xl">
                        From pull request to automated cleanup.
                      </h2>
                    </div>
                    <span className="font-mono text-xs text-[#F0C27A]">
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
                      stroke="#3DDBB0"
                      strokeWidth="2.5"
                    />
                    <circle cx={20 + (activePipelineIdx / 8) * 860} cy="16" r="6" fill="#3DDBB0" />
                  </svg>

                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-9">
                    {WORKFLOW_STEPS.map((st, idx) => {
                      const active = idx === activePipelineIdx;
                      return (
                        <div
                          key={st.id}
                          className={`rounded-lg border p-2.5 transition-all ${
                            active
                              ? 'border-[#3DDBB0] bg-[#16223B]'
                              : 'border-white/10 bg-[#0F1A2E]/80 opacity-65'
                          }`}
                        >
                          <span className="font-mono text-[10px] text-[#3DDBB0]">{st.index}</span>
                          <p className="mt-1 font-display text-[11px] font-semibold text-[#E6EDF7]">
                            {st.shortTitle}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-5 rounded-xl border border-white/12 bg-[#111C33] p-4 font-mono text-xs">
                    <span className="text-[#7EB6FF]">
                      {WORKFLOW_STEPS[activePipelineIdx].label}
                    </span>
                    <p className="mt-1 text-[#E6EDF7]/80">
                      {WORKFLOW_STEPS[activePipelineIdx].payloadSnippet}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 5 (27-33s): SLEEP & WAKE ENGINE */}
            {activeChapter.id === 'sleep-wake' && (
              <div className="relative flex h-full flex-col justify-center p-6 sm:p-12">
                <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-8 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <span className="font-mono text-xs text-[#F0C27A]">
                      Sleep and wake
                    </span>
                    <h2 className="mt-2 font-display text-2xl font-bold text-[#E6EDF7] sm:text-4xl">
                      Automatic sleep when idle. Wake on demand.
                    </h2>
                    <div className="mt-5 flex items-center gap-3 font-mono text-xs">
                      <span className="inline-flex items-center gap-1.5 rounded bg-[#13203A] px-3 py-1.5 text-[#F0C27A]">
                        <Moon className="h-3.5 w-3.5" />
                        <span>{chapterProgress > 0.35 && chapterProgress < 0.72 ? 'State: Sleeping' : 'State: Active'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded bg-[#13203A] px-3 py-1.5 text-[#3DDBB0]">
                        <Zap className="h-3.5 w-3.5" />
                        <span>{chapterProgress >= 0.72 ? 'Request Waking' : 'HTTPS Ready'}</span>
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/12 bg-[#111C33] p-5 md:col-span-7">
                    <svg viewBox="0 0 480 160" className="w-full" fill="none">
                      <line x1="0" y1="130" x2="480" y2="130" stroke="rgba(255,255,255,0.12)" />
                      <path
                        d="M 10 42 L 130 42 L 170 128 L 320 128 L 350 42 L 470 42"
                        stroke="#3DDBB0"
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
                        fill="#F0C27A"
                      />
                    </svg>
                    <p className="mt-2 font-mono text-[11px] text-[#E6EDF7]/60">
                      Inactive containers pause compute and resume automatically upon incoming HTTP traffic.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 6 (33-38s): CONTROL PLANE UI ZOOM */}
            {activeChapter.id === 'console-ui' && (
              <div className="relative flex h-full flex-col justify-center p-6 sm:p-10">
                <div
                  className="mx-auto w-full max-w-4xl rounded-xl border border-white/15 bg-[#111C33] p-5 transition-transform duration-500"
                  style={{
                    transform: `scale(${0.94 + chapterProgress * 0.06})`,
                  }}
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-xs">
                    <span className="inline-flex items-center gap-2 text-[#3DDBB0]">
                      <Globe className="h-3.5 w-3.5" />
                      <span>mayfly.example.com/board</span>
                    </span>
                    <span className="inline-flex items-center gap-2 text-[#7EB6FF]">
                      <GitBranch className="h-3.5 w-3.5" />
                      <span>2 Active · 2 Sleeping</span>
                    </span>
                  </div>
                  <div className="mt-4 space-y-2.5 font-mono text-xs">
                    {[
                      { pr: '#418 feat/checkout-rework', state: 'Running', cost: '₹5/hr', color: '#3DDBB0' },
                      { pr: '#415 fix/cart-discount', state: 'Sleeping', cost: '₹0/hr', color: '#F0C27A' },
                      { pr: '#109 feat/webhook-retries', state: 'Running', cost: '₹5/hr', color: '#3DDBB0' },
                    ].map((row) => (
                      <div
                        key={row.pr}
                        className="flex items-center justify-between rounded-lg border border-white/10 bg-[#08101D] px-4 py-2.5"
                      >
                        <span className="text-[#E6EDF7]">{row.pr}</span>
                        <div className="flex items-center gap-4">
                          <span style={{ color: row.color }}>{row.state}</span>
                          <span className="tabular-nums text-[#E6EDF7]/65">{row.cost}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SCENE 7 (38-43s): INFRASTRUCTURE COST SAVINGS */}
            {activeChapter.id === 'economics' && (
              <div className="relative flex h-full flex-col justify-center p-6 sm:p-12">
                <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-8 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <span className="font-mono text-xs text-[#3DDBB0]">
                      Example
                    </span>
                    <p className="mt-2 font-display text-6xl font-bold tabular-nums text-[#3DDBB0]">
                      80%
                    </p>
                    <p className="mt-1 font-display text-xl font-semibold text-[#E6EDF7]">
                      Less spent on idle previews
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-[#E6EDF7]/65">
                      Example: 10 previews at ₹5/hr, awake 20% of the time
                      over a 30-day month (excludes other infrastructure expenses).
                    </p>
                  </div>
                  <div className="space-y-5 rounded-xl border border-white/12 bg-[#111C33] p-6 md:col-span-7">
                    <div>
                      <div className="flex justify-between font-mono text-xs">
                        <span>Kept awake 24/7</span>
                        <span className="tabular-nums">₹36,000 / mo</span>
                      </div>
                      <div className="mt-2 h-6 w-full rounded bg-white/10">
                        <div
                          className="h-full rounded bg-[#F0C27A] transition-all duration-500"
                          style={{ width: `${Math.min(100, chapterProgress * 140)}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between font-mono text-xs">
                        <span>With Mayfly (awake 20%)</span>
                        <span className="tabular-nums text-[#3DDBB0]">₹7,200 / mo</span>
                      </div>
                      <div className="mt-2 h-6 w-full rounded bg-white/10">
                        <div
                          className="h-full rounded bg-[#3DDBB0] transition-all duration-500"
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
              <div className="relative flex h-full flex-col items-center justify-center p-6 text-center sm:p-12">
                <MayflyLogo className="mb-6 h-16 w-16" tone="dark" />
                <h2 className="font-display text-3xl leading-tight font-bold tracking-tight text-[#E6EDF7] sm:text-5xl lg:text-6xl">
                  Build. Preview. <span className="text-[#3DDBB0]">Sleep. Repeat.</span>
                </h2>
                <p className="mt-4 font-display text-lg font-medium text-[#F0C27A] sm:text-2xl">
                  Preview smarter. Ship faster. Spend less.
                </p>
              </div>
            )}
            </div>
          </div>

          {/* Synchronized Video Captions Strip (Optional Toggle) */}
          {showCaptions && (
            <div className="border-t border-white/10 bg-[#0F1A2E] px-5 py-2.5 text-center text-xs text-[#E6EDF7]/85 sm:text-sm">
              {activeChapter.caption}
            </div>
          )}

          {/* Video Transport & Chapter Scrubber Bar */}
          <div className="border-t border-white/10 bg-[#0B1322] px-4 py-3 sm:px-6">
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
                      clickSound();
                      seekTo(chap.startSec + 0.05);
                    }}
                    title={`${chap.index}. ${chap.title}`}
                    aria-label={`Jump to ${chap.title}`}
                    className="group relative h-2 overflow-hidden rounded-full bg-white/12 cursor-pointer"
                  >
                    <div
                      className="h-full bg-[#3DDBB0] transition-none"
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
                    if (soundOn) mayflyAudio.playPlayToggle(nextPlaying);
                    onSetPlaying(nextPlaying);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#3DDBB0] px-3 text-xs font-semibold text-[#0B1322] hover:bg-[#5FE6C2] cursor-pointer"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    clickSound();
                    seekTo(0);
                    onSetPlaying(true);
                  }}
                  aria-label="Restart video"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 text-[#E6EDF7]/80 hover:bg-white/10 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>

                <span className="ml-2 font-mono text-xs tabular-nums text-[#E6EDF7]/75">
                  {formatTime(currentTime)} / {formatTime(VIDEO_DURATION_SEC)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* On phones the prompt sits here, clear of the small picture */}
                {soundPromptOpen && (
                  <button
                    type="button"
                    onClick={playWithSound}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#3DDBB0] px-3 text-xs font-semibold text-[#0B1322] cursor-pointer sm:hidden"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Play with sound</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={soundOn ? turnSoundOff : turnSoundOn}
                  aria-pressed={soundOn}
                  aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
                  className={`${
                    soundPromptOpen ? 'hidden sm:inline-flex' : 'inline-flex'
                  } h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs cursor-pointer ${
                    soundOn
                      ? 'border-[#F0C27A]/50 bg-[#F0C27A]/15 text-[#F0C27A]'
                      : 'border-white/15 text-[#E6EDF7]/65 hover:text-white'
                  }`}
                >
                  {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{soundOn ? 'Sound on' : 'Sound off'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    clickSound();
                    setSpeed((s) => (s === 1 ? 1.5 : 1));
                  }}
                  className="rounded-md border border-white/15 px-2.5 py-1 font-mono text-xs text-[#E6EDF7]/80 hover:bg-white/10 cursor-pointer"
                >
                  {speed}x
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clickSound();
                    setShowCaptions((c) => !c);
                  }}
                  aria-label="Toggle captions"
                  className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs cursor-pointer ${
                    showCaptions
                      ? 'border-[#3DDBB0]/50 bg-[#3DDBB0]/15 text-[#3DDBB0]'
                      : 'border-white/15 text-[#E6EDF7]/70'
                  }`}
                >
                  <Captions className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Captions</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clickSound();
                    toggleFullscreen();
                  }}
                  aria-label="Toggle fullscreen"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 text-[#E6EDF7]/80 hover:bg-white/10 cursor-pointer"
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
                  clickSound();
                  seekTo(chap.startSec + 0.05);
                }}
                className={`rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                  isCurrent
                    ? 'border-[#3DDBB0] bg-[#13203A]'
                    : 'border-white/10 bg-[#0F1A2E] hover:border-white/25'
                }`}
              >
                <span className="font-mono text-[10px] tabular-nums text-[#3DDBB0]">
                  {formatTime(chap.startSec)}
                </span>
                <p className="mt-0.5 truncate font-display text-xs font-semibold text-[#E6EDF7]">
                  {chap.title}
                </p>
              </button>
            );
          })}
        </div>

      </div>
    </section>
  );
}
