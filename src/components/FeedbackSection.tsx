import { type FormEvent, useEffect, useRef, useState } from 'react';
import { ExternalLink, GitPullRequest, RotateCcw } from 'lucide-react';
import { demoLink } from '../config';
import { MockPreviewPage, type Pin, PinMarker, PullRequestComment } from './MockPreviewPage';

const FIRST_PIN: Pin = { x: 62, y: 93, text: 'White on light green is hard to read. Can this button be darker?' };

const STEPS = [
  { name: 'Drop a pin', detail: 'Click the preview exactly where something looks wrong.' },
  { name: 'Say what you see', detail: 'Type a short note. There’s nothing to install.' },
  { name: 'It’s on the pull request', detail: 'The developer gets the comment with the spot marked.' },
];

export function FeedbackSection() {
  const [pins, setPins] = useState<Pin[]>([FIRST_PIN]);
  const [draft, setDraft] = useState<{ x: number; y: number } | null>(null);
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (draft) inputRef.current?.focus({ preventScroll: true });
  }, [draft]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!draft || !text.trim()) return;
    setPins((prev) => [...prev, { ...draft, text: text.trim() }]);
    setDraft(null);
    setText('');
  };

  return (
    <section
      id="feedback"
      data-section-id="feedback"
      aria-labelledby="feedback-title"
      className="relative snap-start border-t border-white/10 bg-[#111C33] py-16 text-[#E6EDF7] lg:py-24"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs tracking-wide text-[#3DDBB0]">Feedback</p>
            <h2 id="feedback-title" className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Pin the comment where the problem is.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#E6EDF7]/70">
              Reviewers comment on the preview itself, so nobody has to explain which button they meant.
            </p>
            <ol className="mt-7 space-y-5">
              {STEPS.map((s, i) => (
                <li key={s.name} className="flex gap-4">
                  <span className="font-mono text-sm text-[#F0C27A]">{i + 1}</span>
                  <div>
                    <p className="font-display text-base font-bold">{s.name}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-[#E6EDF7]/65">{s.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:col-span-8">
            <div>
              <p className="mb-3 text-sm text-[#E6EDF7]/80">Try it: click anywhere on this page.</p>
              <MockPreviewPage>
                <button
                  type="button"
                  aria-label="Drop a pin on the example page"
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    // A keyboard press has no position, so the pin goes in the middle.
                    const fromKeyboard = e.detail === 0;
                    setDraft({
                      x: fromKeyboard ? 50 : ((e.clientX - r.left) / r.width) * 100,
                      y: fromKeyboard ? 50 : ((e.clientY - r.top) / r.height) * 100,
                    });
                  }}
                  className="absolute inset-0 cursor-crosshair focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0B1322]"
                />
                {pins.map((p, i) => (
                  <PinMarker key={i} n={i + 1} x={p.x} y={p.y} />
                ))}
                {draft && <PinMarker n={pins.length + 1} x={draft.x} y={draft.y} />}
              </MockPreviewPage>
              {draft && (
                <form onSubmit={send} className="mt-3 flex gap-2">
                  <input
                    ref={inputRef}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    maxLength={140}
                    aria-label="Your comment"
                    placeholder="What’s wrong here?"
                    className="min-w-0 flex-1 rounded-md border border-white/20 bg-[#0B1322] px-3 py-2 text-base text-[#E6EDF7] placeholder:text-[#E6EDF7]/45 focus:border-[#3DDBB0] focus:outline-none sm:text-sm"
                  />
                  <button
                    type="submit"
                    disabled={!text.trim()}
                    className="rounded-md bg-[#3DDBB0] px-4 py-2 text-xs font-semibold text-[#0B1322] hover:bg-[#5FE6C2] disabled:opacity-50 cursor-pointer disabled:cursor-default"
                  >
                    Pin it
                  </button>
                </form>
              )}
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between gap-3 text-sm text-[#E6EDF7]/80">
                <span className="inline-flex items-center gap-2">
                  <GitPullRequest className="h-4 w-4 text-[#3DDBB0]" />
                  On the pull request
                </span>
                {pins.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPins([FIRST_PIN]);
                      setDraft(null);
                      setText('');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-[#E6EDF7]/65 hover:text-[#3DDBB0] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Start over
                  </button>
                )}
              </div>
              <div aria-live="polite" className="max-h-[320px] space-y-2.5 overflow-y-auto">
                {pins.map((p, i) => (
                  <PullRequestComment key={i} n={i + 1} text={p.text} />
                ))}
              </div>
              <p className="mt-3 text-xs text-[#E6EDF7]/50">A demo on this page. Nothing you type is sent or saved.</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-white/12 pt-8 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-xl font-bold">What do you think of Mayfly?</h3>
            <p className="mt-1 text-sm text-[#E6EDF7]/70">
              Tell us what’s missing, what’s confusing, or whether your team would use it.
            </p>
          </div>
          <a
            href={demoLink('/contact')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#3DDBB0] px-4 py-2.5 text-sm font-semibold text-[#0B1322] hover:bg-[#5FE6C2] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3DDBB0]"
          >
            Send us feedback
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
