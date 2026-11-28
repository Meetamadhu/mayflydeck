import { Github } from 'lucide-react';
import { MayflyLogo } from './MayflyLogo';

interface TopBarProps {
  activeSection: string;
  isPlayingVideo: boolean;
  onNavigateSection: (sectionId: string) => void;
  onTogglePlayVideo: () => void;
}

const NAV_ITEMS = [
  { id: 'launch-video', label: 'Launch Video' },
  { id: 'designs-sketches', label: 'Designs & Sketches' },
  { id: 'economics', label: 'Economics' },
  { id: 'roadmap', label: 'Roadmap' },
];

export function TopBar({
  activeSection,
  isPlayingVideo,
  onNavigateSection,
  onTogglePlayVideo,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#111214]/92 backdrop-blur-md">
      <div className="mx-auto grid h-20 max-w-[1840px] grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-6 lg:h-24 lg:px-8">
        <nav aria-label="Product showcase sections" className="hidden items-center gap-5 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateSection(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8F25A] ${
                  isActive ? 'text-[#B8F25A]' : 'text-[#F6F5F1]/70 hover:text-[#F6F5F1]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-[17px] left-0 h-[2px] bg-[#B8F25A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <a
          href="#launch-video"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('launch-video');
          }}
          className="col-start-2 inline-flex items-center gap-3 font-display text-xl font-bold tracking-tight text-[#F6F5F1] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8F25A] lg:text-2xl"
        >
          <MayflyLogo className="h-12 w-12 lg:h-16 lg:w-16" tone="dark" />
          Mayfly
        </a>

        <div className="flex items-center justify-end gap-3">
          <a
            href="https://github.com/Meetamadhu/mayflydeck"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Mayfly on GitHub"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-[#F6F5F1] transition-colors hover:border-[#B8F25A]/50 hover:text-[#B8F25A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8F25A]"
          >
            <Github className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={onTogglePlayVideo}
            className="rounded-md bg-[#B8F25A] px-4 py-1.5 text-xs font-semibold text-[#111214] transition-transform duration-150 hover:bg-[#c8f679] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8F25A]"
          >
            {isPlayingVideo ? 'Pause Video' : 'Play Launch Video'}
          </button>
        </div>
      </div>
    </header>
  );
}
