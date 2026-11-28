import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  GitPullRequest,
  Globe,
  Moon,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';

const STATS = [
  { value: '80%', label: 'Potential idle-compute savings', hint: 'Illustrative 20% usage scenario' },
  { value: '1:1', label: 'Dedicated preview per pull request', hint: 'No shared staging collisions' },
  { value: '0', label: 'Idle hours billed while sleeping', hint: 'Wake automatically on access' },
  { value: '9', label: 'Steps from PR open to cleanup', hint: 'GitHub webhook lifecycle' },
];

const STEPS = [
  {
    index: '01',
    icon: GitPullRequest,
    title: 'Open a pull request',
    body: 'Mayfly receives the GitHub webhook and builds an isolated container for that branch only.',
  },
  {
    index: '02',
    icon: Globe,
    title: 'Share a live preview URL',
    body: 'Reviewers, QA, and stakeholders open a unique HTTPS link posted back on the PR thread.',
  },
  {
    index: '03',
    icon: Moon,
    title: 'Sleep, wake, then vanish',
    body: 'Idle previews pause compute. Incoming traffic wakes them. Closed PRs tear everything down.',
  },
];

export function LandingHighlights() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="mt-14 space-y-14 lg:mt-16 lg:space-y-16">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {STATS.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-white/12 bg-[#16181C] px-4 py-5 sm:px-5"
          >
            <p className="font-display text-3xl font-bold tracking-tight text-[#B8F25A] tabular-nums sm:text-4xl">
              {stat.value}
            </p>
            <p className="mt-2 font-display text-sm font-semibold text-[#F6F5F1]">{stat.label}</p>
            <p className="mt-1 font-mono text-[11px] text-[#F6F5F1]/50">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center text-center">
        <p className="font-mono text-xs tracking-wide text-[#C4B5FD]">How Mayfly works</p>
        <h2 className="mt-2 max-w-2xl font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Ephemeral environments with a GitHub-native lifecycle.
        </h2>
        <div className="mt-6 grid w-full grid-cols-1 gap-3 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.index}
                className="rounded-xl border border-white/12 bg-[#16181C] p-5 text-left"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#111214] text-[#B8F25A]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-mono text-[11px] text-[#B8F25A]">{step.index}</span>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#F6F5F1]/70">{step.body}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div
        id="waitlist"
        className="grid grid-cols-1 overflow-hidden rounded-2xl border border-white/12 bg-[#16181C] lg:grid-cols-12"
      >
        <div className="p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8F25A]/30 bg-[#B8F25A]/10 px-2.5 py-1 font-mono text-[11px] text-[#B8F25A]">
            <Sparkles className="h-3 w-3" />
            Pilot waitlist
          </span>
          <h2 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Put a preview on every pull request.
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#F6F5F1]/70">
            Join the design-partner list for GitHub App access. We are onboarding engineering teams
            that want isolated previews without always-on staging.
          </p>
          {submitted ? (
            <p className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#B8F25A]/30 bg-[#B8F25A]/10 px-4 py-3 text-sm text-[#B8F25A]">
              <ShieldCheck className="h-4 w-4" />
              You are on the list. We will reach out when a pilot seat opens.
            </p>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center"
            >
              <label htmlFor="waitlist-email" className="sr-only">
                Work email
              </label>
              <input
                id="waitlist-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="h-11 w-full rounded-md border border-white/15 bg-[#111214] px-3.5 text-sm text-[#F6F5F1] placeholder:text-[#F6F5F1]/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8F25A] sm:max-w-xs"
              />
              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#B8F25A] px-4 text-sm font-semibold text-[#111214] transition-colors hover:bg-[#c8f679] cursor-pointer"
              >
                Join the waitlist
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
        <div className="border-t border-white/10 p-6 sm:p-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:p-10">
          <p className="font-mono text-[11px] tracking-wide text-[#93C5FD]">Included in the pilot</p>
          <ul className="mt-4 space-y-3 text-sm text-[#F6F5F1]/80">
            {[
              'GitHub App install on selected repositories',
              'Automatic sleep, wake, and PR-close cleanup',
              'Shareable HTTPS preview URLs in PR comments',
              'Running-compute cost estimates in the console',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B8F25A]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
