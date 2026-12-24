import { ExternalLink } from 'lucide-react';
import { LIVE_DEMO_URL, demoLink } from '../config';
import { FEATURES } from '../data/launchVideoData';

export function WorkingToday() {
  return (
    <section
      id="working-today"
      data-section-id="working-today"
      aria-labelledby="working-today-title"
      className="relative snap-start border-t border-white/10 bg-[#0B1322] py-16 text-[#E6EDF7] lg:py-20"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-wide text-[#3DDBB0]">Working today</p>
            <h2 id="working-today-title" className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              What the current build does.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#E6EDF7]/70">
              Mayfly runs on a test server in Mumbai. Everything below works there now; the concept screens and the
              numbers elsewhere on this page are illustrations.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={LIVE_DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#3DDBB0] px-4 py-2 text-xs font-semibold text-[#0B1322] hover:bg-[#5FE6C2] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3DDBB0]"
            >
              Open the live demo
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={demoLink('/contact')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/20 px-4 py-2 text-xs font-semibold text-[#E6EDF7] hover:border-[#3DDBB0]/60 hover:text-[#3DDBB0] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3DDBB0]"
            >
              Contact us
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <li key={f.name} className="border-t border-white/12 pt-4">
              <h3 className="font-display text-base font-bold">{f.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#E6EDF7]/65">{f.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
