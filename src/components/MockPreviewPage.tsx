import type { ReactNode } from 'react';

export interface Pin {
  /** Position on the page, in percent. */
  x: number;
  y: number;
  text: string;
}

export function PinMarker({ n, x, y }: { n: number; x: number; y: number }) {
  return (
    <span
      className="pointer-events-none absolute z-10 flex h-7 w-7 -translate-x-1/2 -translate-y-full items-center justify-center rounded-full rounded-bl-none border-2 border-white bg-[#0B1322] font-mono text-[11px] font-semibold text-[#3DDBB0] shadow-lg"
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      {n}
    </span>
  );
}

/** A made-up shop checkout, standing in for a pull request preview. */
export function MockPreviewPage({ children }: { children?: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/15 bg-white text-[#0B1322]">
      <div className="flex items-center gap-1.5 border-b border-black/10 bg-[#E6EDF7] px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-[#0B1322]/25" />
        <span className="h-2 w-2 rounded-full bg-[#0B1322]/25" />
        <span className="ml-2 truncate rounded bg-white px-2 py-0.5 font-mono text-[10px] text-[#0B1322]/70">
          mayfly.example.com/p/acme/web/418
        </span>
      </div>
      <div className="relative">
        <div aria-hidden="true" className="p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="font-display text-sm font-bold sm:text-base">Checkout</span>
            <span className="h-2 w-16 rounded bg-[#0B1322]/15" />
          </div>
          <div className="mt-3 space-y-2">
            {[
              ['#B3D4FF', 'Canvas backpack', '₹1,499'],
              ['#F6DCAE', 'Steel bottle', '₹599'],
            ].map(([color, name, price]) => (
              <div key={name} className="flex items-center gap-3 rounded-lg border border-black/10 p-2">
                <span className="h-8 w-8 shrink-0 rounded" style={{ backgroundColor: color }} />
                <span className="flex-1 text-xs font-medium">{name}</span>
                <span className="font-mono text-xs tabular-nums">{price}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-semibold">
            <span>Total</span>
            <span className="font-mono tabular-nums">₹2,098</span>
          </div>
          <div className="mt-3 rounded-md bg-[#3DDBB0]/60 py-2 text-center text-xs font-semibold text-white">Pay now</div>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PullRequestComment({ n, text }: { n: number; text: string }) {
  return (
    <div className="rounded-lg border border-white/12 bg-[#0B1322] p-3">
      <p className="font-mono text-[11px] text-[#E6EDF7]/60">
        <span className="text-[#3DDBB0]">Pin {n}</span> · acme/web · PR #418
      </p>
      <p className="mt-1 text-sm break-words text-[#E6EDF7]">{text}</p>
    </div>
  );
}
