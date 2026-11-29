import { useEffect, useRef } from 'react';
import gsap from 'gsap';

type GlowVariant = 'hero' | 'studio' | 'drafting' | 'proof' | 'economics' | 'roadmap';

interface AmbientGlowProps {
  variant: GlowVariant;
}

const GLOW_PRESETS: Record<
  GlowVariant,
  {
    primary: string;
    secondary: string;
    primaryPos: string;
    secondaryPos: string;
  }
> = {
  hero: {
    primary: 'radial-gradient(circle, rgba(61,219,176,0.13) 0%, rgba(61,219,176,0) 68%)',
    secondary: 'radial-gradient(circle, rgba(240,194,122,0.13) 0%, rgba(240,194,122,0) 70%)',
    primaryPos: '-top-24 left-[12%] h-[460px] w-[620px]',
    secondaryPos: 'top-[22%] right-[6%] h-[420px] w-[540px]',
  },
  studio: {
    primary: 'radial-gradient(circle, rgba(240,194,122,0.11) 0%, rgba(240,194,122,0) 70%)',
    secondary: 'radial-gradient(circle, rgba(126,182,255,0.11) 0%, rgba(126,182,255,0) 70%)',
    primaryPos: '-top-16 right-[14%] h-[420px] w-[520px]',
    secondaryPos: 'bottom-[-80px] left-[10%] h-[380px] w-[500px]',
  },
  drafting: {
    primary: 'radial-gradient(circle, rgba(61,219,176,0.16) 0%, rgba(61,219,176,0) 70%)',
    secondary: 'radial-gradient(circle, rgba(126,182,255,0.16) 0%, rgba(126,182,255,0) 72%)',
    primaryPos: 'top-[8%] right-[10%] h-[420px] w-[520px]',
    secondaryPos: 'bottom-[4%] left-[6%] h-[380px] w-[460px]',
  },
  proof: {
    primary: 'radial-gradient(circle, rgba(126,182,255,0.11) 0%, rgba(126,182,255,0) 70%)',
    secondary: 'radial-gradient(circle, rgba(61,219,176,0.09) 0%, rgba(61,219,176,0) 72%)',
    primaryPos: '-top-20 left-[18%] h-[380px] w-[540px]',
    secondaryPos: 'bottom-[-90px] right-[12%] h-[360px] w-[460px]',
  },
  economics: {
    primary: 'radial-gradient(circle, rgba(61,219,176,0.16) 0%, rgba(61,219,176,0) 72%)',
    secondary: 'radial-gradient(circle, rgba(240,194,122,0.17) 0%, rgba(240,194,122,0) 72%)',
    primaryPos: 'top-[4%] left-[8%] h-[460px] w-[560px]',
    secondaryPos: 'bottom-[10%] right-[8%] h-[460px] w-[540px]',
  },
  roadmap: {
    primary: 'radial-gradient(circle, rgba(240,194,122,0.11) 0%, rgba(240,194,122,0) 70%)',
    secondary: 'radial-gradient(circle, rgba(61,219,176,0.09) 0%, rgba(61,219,176,0) 72%)',
    primaryPos: 'top-[6%] right-[10%] h-[500px] w-[600px]',
    secondaryPos: 'bottom-[12%] left-[8%] h-[460px] w-[540px]',
  },
};

export function AmbientGlow({ variant }: AmbientGlowProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const preset = GLOW_PRESETS[variant];

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const orbs = gsap.utils.toArray<HTMLElement>('.ambient-orb', el);
      orbs.forEach((orb, idx) => {
        gsap.to(orb, {
          x: idx === 0 ? 28 : -24,
          y: idx === 0 ? 18 : -20,
          scale: idx === 0 ? 1.06 : 0.95,
          duration: idx === 0 ? 11 : 14,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <div
        className={`ambient-orb absolute rounded-full blur-3xl ${preset.primaryPos}`}
        style={{ background: preset.primary }}
      />
      <div
        className={`ambient-orb absolute rounded-full blur-3xl ${preset.secondaryPos}`}
        style={{ background: preset.secondary }}
      />
    </div>
  );
}
