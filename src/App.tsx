import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { TopBar } from './components/TopBar';
import { LaunchVideoStage } from './components/LaunchVideoStage';
import { DesignsAndSketches } from './components/DesignsAndSketches';
import { GitHubPrStatsProof } from './components/GitHubPrStatsProof';
import { WorkingToday } from './components/WorkingToday';
import { LaunchDetails } from './components/LaunchDetails';
import { Footer } from './components/Footer';
import { SectionDotNav } from './components/SectionDotNav';
import { AmbientMouseFollower } from './components/AmbientMouseFollower';

export default function App() {
  const [activeSection, setActiveSection] = useState('launch-video');
  const [isPlayingVideo, setIsPlayingVideo] = useState(true);

  const transitionMaskRef = useRef<HTMLDivElement>(null);
  const transitionTlRef = useRef<gsap.core.Timeline | null>(null);

  const navigateToSection = useCallback(
    (sectionId: string) => {
      const el = document.getElementById(sectionId);
      if (!el) return;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const maskEl = transitionMaskRef.current;

      if (prefersReducedMotion || !maskEl || activeSection === sectionId) {
        el.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
        setActiveSection(sectionId);
        return;
      }

      transitionTlRef.current?.kill();

      const tl = gsap.timeline();
      transitionTlRef.current = tl;

      tl.set(maskEl, {
        clipPath: 'inset(100% 0% 0% 0%)',
        opacity: 0,
      })
        .to(maskEl, {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 0.86,
          duration: 0.18,
          ease: 'power2.inOut',
        })
        .add(() => {
          el.scrollIntoView({ behavior: 'auto', block: 'start' });
          setActiveSection(sectionId);
          gsap.fromTo(
            el,
            { opacity: 0.45, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.32,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        })
        .to(maskEl, {
          clipPath: 'inset(0% 0% 100% 0%)',
          opacity: 0,
          duration: 0.24,
          ease: 'power3.out',
        });
    },
    [activeSection]
  );

  useEffect(() => {
    return () => {
      transitionTlRef.current?.kill();
    };
  }, []);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-section-id]'));
    if (sections.length === 0) return;

    const mainEl = document.getElementById('main-content');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-section-id');
            if (id) setActiveSection(id);
          }
        });
      },
      { root: mainEl, rootMargin: '-30% 0px -50% 0px', threshold: 0.01 }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const handleTogglePlayVideo = () => {
    setIsPlayingVideo((prev) => !prev);
    navigateToSection('launch-video');
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#0B1322] text-[#E6EDF7]">
      {/* Ambient Mouse Follower */}
      <AmbientMouseFollower activeSection={activeSection} />

      {/* Cinematic Slide-Mask & Cross-Fade Section Transition Curtain */}
      <div
        ref={transitionMaskRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 bg-[#08101D] opacity-0"
        style={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      >
        <div className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#3DDBB0]/75" />
      </div>

      <TopBar
        activeSection={activeSection}
        isPlayingVideo={isPlayingVideo}
        onNavigateSection={navigateToSection}
        onTogglePlayVideo={handleTogglePlayVideo}
      />

      <SectionDotNav
        activeSection={activeSection}
        onNavigateSection={navigateToSection}
      />

      <main
        id="main-content"
        className="relative flex-1 overflow-y-auto [overflow-x:clip] scroll-smooth snap-y snap-proximity motion-reduce:scroll-auto motion-reduce:snap-none"
      >
        <LaunchVideoStage
          isPlaying={isPlayingVideo}
          onSetPlaying={setIsPlayingVideo}
          onJumpToDesigns={() => navigateToSection('designs-sketches')}
        />
        <DesignsAndSketches />
        <WorkingToday />
        <GitHubPrStatsProof />
        <LaunchDetails
          onReplayVideo={() => {
            setIsPlayingVideo(true);
            navigateToSection('launch-video');
          }}
        />
        <Footer onNavigateSection={navigateToSection} />
      </main>
    </div>
  );
}
