import { type FormEvent, useEffect, useState } from 'react';
import { ArrowUp, Check, ExternalLink, GitBranch, Mail, Shield, X } from 'lucide-react';
import { MayflyLogo } from './MayflyLogo';

type FooterDialogType = 'privacy' | 'terms' | 'security' | 'contact' | null;

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
}

const LEGAL_COPY: Record<
  'privacy' | 'terms' | 'security',
  { title: string; subtitle: string; points: string[] }
> = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'Ephemeral-by-default data handling for pull request environments',
    points: [
      'Mayfly processes repository metadata, webhook payloads, and build logs strictly to provision and manage pull request preview environments.',
      'When a GitHub pull request closes or merges, associated container instances and transient runtime artifacts are scheduled for automated cleanup.',
      'We do not sell workspace telemetry or repository metadata to third parties.',
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'Illustrative pre-launch terms for pilot and commercial previews',
    points: [
      'Subscription tiers and optional usage-based compute billing apply per connected GitHub organization according to selected workspace limits.',
      'Customers retain full ownership of source code, container images, and application data deployed inside isolated previews.',
      'Preview URLs are intended for development, QA, and stakeholder review workflows prior to production release.',
    ],
  },
  security: {
    title: 'Security & Isolation',
    subtitle: 'Container boundaries and least-privilege GitHub access',
    points: [
      'Each pull request builds and runs inside an isolated container environment rather than a shared staging server.',
      'GitHub App permissions follow least-privilege repository scopes for pull request status checks, webhook events, and preview URL comments.',
      'Idle containers transition automatically to sleep mode with zero active compute until accessed via an authorized preview request.',
    ],
  },
};

export function Footer({ onNavigateSection }: FooterProps) {
  const [activeDialog, setActiveDialog] = useState<FooterDialogType>(null);
  const [email, setEmail] = useState('');
  const [orgName, setOrgName] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!activeDialog) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveDialog(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDialog]);

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mainEl = document.getElementById('main-content');
    const target = mainEl ?? window;
    target.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const openContact = () => {
    setFormError(null);
    setSubmitted(false);
    setActiveDialog('contact');
  };

  const handleContactSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      setFormError('Please enter a valid work email address.');
      return;
    }
    if (message.trim().length < 10) {
      setFormError('Please share a brief note (at least 10 characters) about your team or PR workflow.');
      return;
    }

    setFormError(null);
    setSubmitted(true);
  };

  const activeLegal =
    activeDialog && activeDialog !== 'contact' ? LEGAL_COPY[activeDialog] : null;

  return (
    <>
      <footer
        aria-label="Site footer"
        className="snap-start border-t border-white/10 bg-[#0B0C0E] pt-16 pb-24 text-[#F6F5F1]"
      >
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            {/* Brand Column */}
            <div className="md:col-span-5">
              <div className="flex items-center gap-3">
                <MayflyLogo className="h-8 w-8" tone="dark" />
                <span className="font-display text-lg font-bold tracking-tight text-[#F6F5F1]">
                  Mayfly
                </span>
              </div>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#F6F5F1]/70">
                Automated ephemeral preview environments for GitHub pull requests. Preview smarter.
                Ship faster. Spend less.
              </p>
            </div>

            {/* Presentation Sections */}
            <div className="md:col-span-2">
              <p className="font-mono text-xs text-[#F6F5F1]/50">Showcase</p>
              <ul className="mt-3 space-y-2 text-sm text-[#F6F5F1]/80">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('launch-video')}
                    className="hover:text-[#B8F25A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Launch Video
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('designs-sketches')}
                    className="hover:text-[#B8F25A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Designs &amp; Sketches
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('pr-social-proof')}
                    className="hover:text-[#B8F25A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    PR Activity Proof
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('economics')}
                    className="hover:text-[#B8F25A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Economics
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('roadmap')}
                    className="hover:text-[#B8F25A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Roadmap
                  </button>
                </li>
              </ul>
            </div>

            {/* Social & Engineering */}
            <div className="md:col-span-2">
              <p className="font-mono text-xs text-[#F6F5F1]/50">Community</p>
              <ul className="mt-3 space-y-2 text-sm text-[#F6F5F1]/80">
                <li>
                  <a
                    href="https://github.com/mayfly-dev/mayfly"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#B8F25A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <GitBranch className="h-3.5 w-3.5 text-[#93C5FD]" />
                    <span>GitHub Repo</span>
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/marketplace"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#B8F25A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>GitHub Marketplace</span>
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openContact}
                    className="inline-flex items-center gap-1.5 hover:text-[#B8F25A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#C4B5FD]" />
                    <span>Contact Us</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div className="md:col-span-3">
              <p className="font-mono text-xs text-[#F6F5F1]/50">Legal &amp; Trust</p>
              <ul className="mt-3 space-y-2 text-sm text-[#F6F5F1]/80">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveDialog('privacy')}
                    className="hover:text-[#B8F25A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveDialog('terms')}
                    className="hover:text-[#B8F25A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Terms of Service
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveDialog('security')}
                    className="inline-flex items-center gap-1.5 hover:text-[#B8F25A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Shield className="h-3.5 w-3.5 text-[#B8F25A]" />
                    <span>Security Overview</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Quiet Copyright & Back-to-top Bar */}
          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#F6F5F1]/55 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} Mayfly. Ephemeral preview environments for GitHub.</p>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-1.5 font-mono text-xs text-[#F6F5F1]/80 hover:border-[#B8F25A]/50 hover:text-[#B8F25A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Back to Top</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Accessible Legal & Contact Modal */}
      {activeDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveDialog(null);
          }}
        >
          <div className="w-full max-w-lg rounded-xl border border-white/15 bg-[#16181C] p-6 text-[#F6F5F1] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h2 id="footer-dialog-title" className="font-display text-xl font-bold">
                  {activeDialog === 'contact' ? 'Contact Mayfly' : activeLegal?.title}
                </h2>
                <p className="mt-1 text-xs text-[#F6F5F1]/65">
                  {activeDialog === 'contact'
                    ? 'Request pilot onboarding or share your GitHub pull request workflow.'
                    : activeLegal?.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveDialog(null)}
                aria-label="Close dialog"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-[#F6F5F1]/70 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activeLegal && (
              <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#F6F5F1]/80">
                {activeLegal.points.map((point) => (
                  <p key={point} className="rounded-lg border border-white/10 bg-[#111214] p-3.5 text-xs">
                    {point}
                  </p>
                ))}
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveDialog(null)}
                    className="rounded-md bg-[#B8F25A] px-4 py-2 text-xs font-semibold text-[#111214] hover:bg-[#c8f679] cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            {activeDialog === 'contact' && (
              <div className="mt-5">
                {submitted ? (
                  <div className="rounded-lg border border-[#B8F25A]/40 bg-[#111214] p-5">
                    <div className="flex items-center gap-2 font-display text-base font-bold text-[#B8F25A]">
                      <Check className="h-4 w-4" />
                      <span>Inquiry recorded</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#F6F5F1]/80">
                      Thank you. Your note from <span className="font-mono">{email.trim()}</span>
                      {orgName.trim() ? ` (${orgName.trim()})` : ''} has been logged for pilot
                      follow-up.
                    </p>
                    <div className="mt-4 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveDialog(null);
                          setEmail('');
                          setOrgName('');
                          setMessage('');
                          setSubmitted(false);
                        }}
                        className="rounded-md bg-[#B8F25A] px-4 py-2 text-xs font-semibold text-[#111214] hover:bg-[#c8f679] cursor-pointer"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                    <div>
                      <label htmlFor="contact-email" className="block font-mono text-xs text-[#F6F5F1]/75">
                        Work Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="team@company.dev"
                        className="mt-1.5 w-full rounded-md border border-white/15 bg-[#111214] px-3 py-2 text-sm text-[#F6F5F1] placeholder:text-[#F6F5F1]/35 focus:border-[#B8F25A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-org" className="block font-mono text-xs text-[#F6F5F1]/75">
                        GitHub Organization (optional)
                      </label>
                      <input
                        id="contact-org"
                        type="text"
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        placeholder="acme-engineering"
                        className="mt-1.5 w-full rounded-md border border-white/15 bg-[#111214] px-3 py-2 text-sm text-[#F6F5F1] placeholder:text-[#F6F5F1]/35 focus:border-[#B8F25A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-msg" className="block font-mono text-xs text-[#F6F5F1]/75">
                        How can we help?
                      </label>
                      <textarea
                        id="contact-msg"
                        rows={3}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell us about your staging bottlenecks or pilot interest..."
                        className="mt-1.5 w-full rounded-md border border-white/15 bg-[#111214] px-3 py-2 text-sm text-[#F6F5F1] placeholder:text-[#F6F5F1]/35 focus:border-[#B8F25A] focus:outline-none"
                      />
                    </div>

                    {formError && (
                      <p role="alert" className="font-mono text-xs text-red-300">
                        {formError}
                      </p>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveDialog(null)}
                        className="rounded-md border border-white/15 px-3.5 py-2 text-xs text-[#F6F5F1]/75 hover:bg-white/10 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-md bg-[#B8F25A] px-4 py-2 text-xs font-semibold text-[#111214] hover:bg-[#c8f679] cursor-pointer"
                      >
                        Send Message
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
