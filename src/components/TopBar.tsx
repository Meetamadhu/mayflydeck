import { MayflyLogo } from './MayflyLogo';
import { demoLink } from '../config';

interface TopBarProps {
  activeSection: string;
  isPlayingVideo: boolean;
  onNavigateSection: (sectionId: string) => void;
  onTogglePlayVideo: () => void;
}

const NAV_ITEMS = [
  { id: 'launch-video', label: 'Launch Video' },
  { id: 'designs-sketches', label: 'Designs & Sketches' },
  { id: 'working-today', label: 'Working today' },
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
    <header className="relative z-40 shrink-0 border-b border-white/10 bg-[#0B1322]/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single clean text wordmark */}
        <a
          href="#launch-video"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('launch-video');
          }}
          className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-[#E6EDF7] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3DDBB0]"
        >
          <MayflyLogo className="h-7 w-7" tone="dark" />
          Mayfly
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav aria-label="Product showcase sections" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateSection(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3DDBB0] ${
                  isActive ? 'text-[#3DDBB0]' : 'text-[#E6EDF7]/70 hover:text-[#E6EDF7]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-[17px] left-0 h-[2px] bg-[#3DDBB0]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={demoLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md border border-white/20 px-3 py-1.5 text-xs font-semibold text-[#E6EDF7] transition-colors duration-150 hover:border-[#3DDBB0]/60 hover:text-[#3DDBB0] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3DDBB0]"
          >
            Live demo
          </a>
          <button
            type="button"
            onClick={onTogglePlayVideo}
            className="rounded-md bg-[#3DDBB0] px-4 py-1.5 text-xs font-semibold text-[#0B1322] transition-transform duration-150 hover:bg-[#5FE6C2] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3DDBB0]"
          >
            {isPlayingVideo ? 'Pause Video' : 'Play Launch Video'}
          </button>
        </div>
      </div>
    </header>
  );
}
