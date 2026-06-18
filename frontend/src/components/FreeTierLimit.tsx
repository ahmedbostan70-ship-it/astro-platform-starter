import React from 'react';

interface FreeTierLimitProps {
  pageCount: number;
  maxPages: number;
  conversionsRemaining: number;
  onUpgrade: () => void;
}

export function FreeTierLimit({ pageCount, maxPages, conversionsRemaining, onUpgrade }: FreeTierLimitProps) {
  const pagesExceeded = pageCount > maxPages;
  const conversionsExhausted = conversionsRemaining <= 0;

  if (!pagesExceeded && !conversionsExhausted && conversionsRemaining > 2) return null;

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
      <div className="flex items-start gap-3">
        <div className="rounded-full bg-amber-100 p-2">
          <svg className="h-5 w-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-amber-800">
            {pagesExceeded
              ? 'Page limit reached'
              : conversionsExhausted
                ? 'Daily conversion limit reached'
                : `${conversionsRemaining} conversion${conversionsRemaining !== 1 ? 's' : ''} remaining today`}
          </h3>
          <p className="mt-1 text-xs text-amber-700">
            {pagesExceeded
              ? `Free tier allows up to ${maxPages} pages per PDF. Upgrade to Pro for unlimited pages.`
              : conversionsExhausted
                ? `You've used all ${maxPages} free conversions today. Upgrade to Pro for unlimited daily conversions.`
                : 'Upgrade to Pro for unlimited conversions and more features.'}
          </p>
          <button
            onClick={onUpgrade}
            className="mt-2 rounded-lg bg-amber-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-amber-700"
          >
            Upgrade to Pro
          </button>
        </div>
      </div>
    </div>
  );
}