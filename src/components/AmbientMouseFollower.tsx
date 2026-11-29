import { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface AmbientMouseFollowerProps {
  activeSection: string;
}

const SECTION_HALO_STYLES: Record<
  string,
  { outer: string; inner: string }
> = {
  'launch-video': {
    outer:
      'radial-gradient(circle, rgba(61,219,176,0.14) 0%, rgba(240,194,122,0.08) 42%, rgba(11,19,34,0) 72%)',
    inner:
      'radial-gradient(circle, rgba(61,219,176,0.20) 0%, rgba(61,219,176,0) 68%)',
  },
  'designs-sketches': {
    outer:
      'radial-gradient(circle, rgba(126,182,255,0.15) 0%, rgba(240,194,122,0.09) 44%, rgba(11,19,34,0) 72%)',
    inner:
      'radial-gradient(circle, rgba(126,182,255,0.20) 0%, rgba(126,182,255,0) 68%)',
  },
  economics: {
    outer:
      'radial-gradient(circle, rgba(240,194,122,0.20) 0%, rgba(61,219,176,0.12) 45%, rgba(230,237,247,0) 74%)',
    inner:
      'radial-gradient(circle, rgba(61,219,176,0.22) 0%, rgba(61,219,176,0) 68%)',
  },
  roadmap: {
    outer:
      'radial-gradient(circle, rgba(240,194,122,0.15) 0%, rgba(61,219,176,0.09) 44%, rgba(11,19,34,0) 72%)',
    inner:
      'radial-gradient(circle, rgba(240,194,122,0.20) 0%, rgba(240,194,122,0) 68%)',
  },
};

export function AmbientMouseFollower({ activeSection }: AmbientMouseFollowerProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const isVisibleRef = useRef(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!wrap || !outer || !inner) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (prefersReducedMotion || !hasFinePointer) return;

    const initialX = window.innerWidth / 2;
    const initialY = window.innerHeight / 2;

    gsap.set(wrap, { opacity: 0 });
    gsap.set([outer, inner], {
      xPercent: -50,
      yPercent: -50,
      x: initialX,
      y: initialY,
    });

    const outerX = gsap.quickTo(outer, 'x', { duration: 0.65, ease: 'power3.out' });
    const outerY = gsap.quickTo(outer, 'y', { duration: 0.65, ease: 'power3.out' });
    const innerX = gsap.quickTo(inner, 'x', { duration: 0.28, ease: 'power2.out' });
    const innerY = gsap.quickTo(inner, 'y', { duration: 0.28, ease: 'power2.out' });

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;

      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        gsap.set([outer, inner], { x: e.clientX, y: e.clientY });
        gsap.to(wrap, { opacity: 1, duration: 0.4, ease: 'power2.out', overwrite: 'auto' });
      }

      outerX(e.clientX);
      outerY(e.clientY);
      innerX(e.clientX);
      innerY(e.clientY);

      const targetEl = e.target instanceof Element ? e.target : null;
      const isInteractive = Boolean(
        targetEl?.closest('button, a, input, textarea, [role="button"]')
      );
      gsap.to(inner, {
        scale: isInteractive ? 1.28 : 1,
        duration: 0.25,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const onMouseLeave = () => {
      isVisibleRef.current = false;
      gsap.to(wrap, { opacity: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      gsap.killTweensOf([wrap, outer, inner]);
    };
  }, []);

  const palette = SECTION_HALO_STYLES[activeSection] ?? SECTION_HALO_STYLES['launch-video'];

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden opacity-0"
    >
      <div
        ref={outerRef}
        className="absolute top-0 left-0 h-[440px] w-[440px] rounded-full blur-3xl transition-[background] duration-500"
        style={{ background: palette.outer }}
      />
      <div
        ref={innerRef}
        className="absolute top-0 left-0 h-[160px] w-[160px] rounded-full blur-2xl transition-[background] duration-500"
        style={{ background: palette.inner }}
      />
    </div>
  );
}
