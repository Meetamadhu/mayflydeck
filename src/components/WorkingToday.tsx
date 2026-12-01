import { ExternalLink } from 'lucide-react';
import { demoLink } from '../config';

/** What the Mayfly build on the test server actually does today, as opposed to the concepts and sample data elsewhere on this page. */
const FEATURES: { name: string; detail: string }[] = [
  {
    name: 'A preview for every pull request',
    detail: 'Opening a pull request builds the repository’s Dockerfile and posts a preview link on the pull request. Closing or merging it removes the preview.',
  },
  {
    name: 'Sleep and wake',
    detail: 'Previews nobody is looking at go to sleep. Opening the link wakes the preview in a few seconds.',
  },
  {
    name: 'Feedback pins',
    detail: 'Reviewers drop a pin on the preview page and type a comment, and it reaches the pull request with the spot they pinned.',
  },
  {
    name: 'Board, admin and Cost pages',
    detail: 'One board shows every preview and its state, and the Cost page shows awake hours and an estimate of what they cost.',
  },
  {
    name: 'Plans and prepaid credit',
    detail: 'Sandbox, Pay as you go and Enterprise, with credit added through Razorpay in test mode. Demo pricing: nothing is charged.',
  },
  {
    name: 'Phone app',
    detail: 'An Android app for the board, and on iPhone and iPad Mayfly installs from Safari with Add to Home Screen, so the team can check previews from a phone.',
  },
  {
    name: 'Contact us and an inbox',
    detail: 'Visitors write to the team from the Contact us page; admins read, answer by email and tidy the messages on a Messages page.',
  },
  {
    name: 'Locked down',
    detail: 'Every GitHub webhook is checked against its signature, forks are refused, preview settings are stored encrypted, and an optional team password keeps links private.',
  },
];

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
              href={demoLink()}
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
