import { useState } from 'react';
import { Lightbulb, X } from 'lucide-react';

interface SectionTipProps {
  sectionLabel: string;
  tip: string;
  tone: 'light' | 'dark';
  className?: string;
}

export function SectionTip({ sectionLabel, tip, tone, className = '' }: SectionTipProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return (
      <div className={className}>
        <button
          type="button"
          onClick={() => setDismissed(false)}
          className={`inline-flex items-center gap-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
            tone === 'light'
              ? 'text-[#0B1322]/55 hover:text-[#0B1322]'
              : 'text-[#E6EDF7]/55 hover:text-[#3DDBB0]'
          }`}
        >
          <Lightbulb className="h-3 w-3" />
          <span>Show tip · {sectionLabel}</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label={`${sectionLabel} tip`}
      className={`flex items-center justify-between gap-4 rounded-lg border px-3.5 py-2.5 text-xs ${
        tone === 'light'
          ? 'border-black/10 bg-white/75 text-[#0B1322]/80'
          : 'border-white/10 bg-[#111C33]/75 text-[#E6EDF7]/80'
      } ${className}`}
    >
      <div className="flex items-start gap-2.5 sm:items-center">
        <Lightbulb
          className={`mt-0.5 h-3.5 w-3.5 shrink-0 sm:mt-0 ${
            tone === 'light' ? 'text-[#0B1322]' : 'text-[#3DDBB0]'
          }`}
        />
        <p className="leading-relaxed">
          <span
            className={`font-mono text-[11px] font-semibold ${
              tone === 'light' ? 'text-[#0B1322]' : 'text-[#3DDBB0]'
            }`}
          >
            Tip · {sectionLabel}:
          </span>{' '}
          <span>{tip}</span>
        </p>
      </div>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label={`Dismiss ${sectionLabel} tip`}
        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded transition-colors cursor-pointer ${
          tone === 'light'
            ? 'text-[#0B1322]/45 hover:bg-black/5 hover:text-[#0B1322]'
            : 'text-[#E6EDF7]/45 hover:bg-white/10 hover:text-[#E6EDF7]'
        }`}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </aside>
  );
}
