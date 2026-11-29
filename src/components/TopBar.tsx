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
    <header className="relative z-40 shrink-0 border-b border-white/10 bg-[#111214]/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single clean text wordmark */}
        <a
          href="#launch-video"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('launch-video');
          }}
          className="font-display text-lg font-bold tracking-tight text-[#F6F5F1] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8F25A]"
        >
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

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="https://13-202-0-130.sslip.io"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md border border-white/20 px-3 py-1.5 text-xs font-semibold text-[#F6F5F1] transition-colors duration-150 hover:border-[#B8F25A]/60 hover:text-[#B8F25A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8F25A]"
          >
            Live demo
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
