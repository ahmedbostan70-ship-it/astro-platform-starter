import React from 'react';

interface GoProCTAProps {
  variant?: 'banner' | 'modal' | 'inline';
  onClose?: () => void;
}

export function GoProCTA({ variant = 'inline', onClose }: GoProCTAProps) {
  const content = (
    <div className="rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white shadow-lg">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-lg font-bold">Upgrade to PDF Master Pro</h3>
          <ul className="mt-3 space-y-2 text-sm text-blue-100">
            <li className="flex items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Unlimited pages per PDF
            </li>
            <li className="flex items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Batch processing &amp; advanced compression
            </li>
            <li className="flex items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              No daily limits &mdash; convert as much as you need
            </li>
            <li className="flex items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Priority export &mdash; ad-free experience
            </li>
          </ul>
          <a
            href="/pricing"
            className="mt-4 inline-block rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-blue-700 shadow-sm transition-colors hover:bg-blue-50"
          >
            Go Pro &rarr;
          </a>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-4 rounded-full p-1 text-blue-200 hover:bg-white/10 hover:text-white"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );

  if (variant === 'modal') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="max-w-md">{content}</div>
      </div>
    );
  }

  return content;
}