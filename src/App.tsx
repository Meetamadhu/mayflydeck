import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { TopBar } from './components/TopBar';
import { LaunchVideoStage } from './components/LaunchVideoStage';
import { DesignsAndSketches } from './components/DesignsAndSketches';
import { LaunchDetails } from './components/LaunchDetails';
import { SectionDotNav } from './components/SectionDotNav';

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
          duration: 0.1,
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
              duration: 0.16,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        })
        .to(maskEl, {
          clipPath: 'inset(0% 0% 100% 0%)',
          opacity: 0,
          duration: 0.12,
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

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-section-id');
            if (id) setActiveSection(id);
          }
        });
      },
      { rootMargin: '-30% 0px -50% 0px', threshold: 0.01 }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const handleTogglePlayVideo = () => {
    setIsPlayingVideo((prev) => !prev);
    navigateToSection('launch-video');
  };

  return (
    <div className="min-h-screen bg-[#111214] text-[#F6F5F1]">
      {/* Cinematic Slide-Mask & Cross-Fade Section Transition Curtain */}
      <div
        ref={transitionMaskRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 bg-[#0B0C0E] opacity-0"
        style={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      >
        <div className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#B8F25A]/75" />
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

      <main>
        <LaunchVideoStage
          isPlaying={isPlayingVideo}
          onSetPlaying={setIsPlayingVideo}
          onJumpToDesigns={() => navigateToSection('designs-sketches')}
        />
        <DesignsAndSketches />
        <LaunchDetails
          onReplayVideo={() => {
            setIsPlayingVideo(true);
            navigateToSection('launch-video');
          }}
        />
      </main>
    </div>
  );
}
