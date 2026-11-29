interface SectionDotItem {
  id: string;
  label: string;
}

const SECTIONS: SectionDotItem[] = [
  { id: 'launch-video', label: 'Launch Video' },
  { id: 'designs-sketches', label: 'Designs & Sketches' },
  { id: 'working-today', label: 'Working today' },
  { id: 'economics', label: 'Economics' },
  { id: 'roadmap', label: 'Roadmap' },
];

interface SectionDotNavProps {
  activeSection: string;
  onNavigateSection: (sectionId: string) => void;
}

export function SectionDotNav({
  activeSection,
  onNavigateSection,
}: SectionDotNavProps) {
  return (
    <nav
      aria-label="Section dot navigation"
      className="fixed top-1/2 right-3 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 rounded-lg border border-white/10 bg-[#0B1322]/75 px-1.5 py-2.5 backdrop-blur-md md:flex lg:right-5"
    >
      {SECTIONS.map((section) => {
        const isActive = activeSection === section.id;
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => onNavigateSection(section.id)}
            aria-label={`Jump to ${section.label}`}
            aria-current={isActive ? 'location' : undefined}
            className="group relative flex h-5 w-5 items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3DDBB0]"
          >
            {/* Hover / Focus Label Tooltip */}
            <span
              className={`pointer-events-none absolute right-7 rounded-md border border-white/12 bg-[#0B1322]/95 px-2.5 py-1 font-mono text-[11px] whitespace-nowrap shadow-md transition-all duration-150 ${
                isActive
                  ? 'translate-x-0 text-[#3DDBB0] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                  : 'translate-x-1 text-[#E6EDF7] opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100'
              }`}
            >
              {section.label}
            </span>

            {/* Marker Dot */}
            <span
              aria-hidden="true"
              className={`block rounded-full transition-all duration-200 ease-out ${
                isActive
                  ? 'h-2.5 w-2.5 scale-100 bg-[#3DDBB0] ring-4 ring-[#3DDBB0]/20'
                  : 'h-1.5 w-1.5 scale-100 bg-[#E6EDF7]/40 group-hover:scale-125 group-hover:bg-[#E6EDF7]/85'
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
