import React, { useState, useCallback } from 'react';
import type { ImageItem, CompressionLevel } from './types';
import { FREE_TIER } from './types';
import { ImageUpload } from './components/ImageUpload';
import { ThumbnailGallery } from './components/ThumbnailGallery';
import { CompressionControl } from './components/CompressionControl';
import { FreeTierLimit } from './components/FreeTierLimit';
import { GoProCTA } from './components/GoProCTA';
import { usePdfGenerator } from './hooks/usePdfGenerator';
import { useRateLimit } from './hooks/useRateLimit';

export default function App() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [compressionLevel, setCompressionLevel] = useState<CompressionLevel>('medium');
  const [showProModal, setShowProModal] = useState(false);
  const [showProBanner, setShowProBanner] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const { generatePdf, isGenerating, progress } = usePdfGenerator();
  const { remaining: conversionsRemaining, isLimitReached: conversionsExhausted, incrementUsage } = useRateLimit(FREE_TIER.maxConversionsPerDay);

  const handleImagesAdd = useCallback((newImages: ImageItem[]) => {
    setImages((prev) => [...prev, ...newImages]);
  }, []);

  const handleRemove = useCallback((id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  }, []);

  const handleReorder = useCallback((reordered: ImageItem[]) => {
    setImages(reordered);
  }, []);

  const handleDownload = useCallback(async () => {
    if (images.length === 0) return;

    // Check free tier limits
    if (images.length > FREE_TIER.maxPages) {
      setShowProModal(true);
      return;
    }

    if (conversionsExhausted) {
      setShowProBanner(true);
      return;
    }

    setStatusMessage('Generating PDF...');

    try {
      const pdfBlob = await generatePdf(images, compressionLevel);
      incrementUsage();

      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pdf-master-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setStatusMessage('PDF downloaded successfully!');
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err) {
      console.error('PDF generation failed:', err);
      setStatusMessage('Error generating PDF. Please try again.');
      setTimeout(() => setStatusMessage(null), 5000);
    }
  }, [images, compressionLevel, conversionsExhausted, generatePdf, incrementUsage]);

  const handleClearAll = useCallback(() => {
    setImages([]);
    setStatusMessage(null);
  }, []);

  const maxPages = FREE_TIER.maxPages;
  const canGenerate = images.length > 0 && !isGenerating;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-600 p-2">
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">PDF Master Pro</h1>
              <p className="text-xs text-gray-500">Convert images to PDF in seconds</p>
            </div>
          </div>
          {images.length > 0 && (
            <button
              onClick={handleClearAll}
              className="rounded-lg px-3 py-1.5 text-sm text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
            >
              Clear all
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="space-y-6">
          {/* Free Tier Limit Warning */}
          {(showProBanner || (images.length > 0 && conversionsRemaining <= 2)) && (
            <FreeTierLimit
              pageCount={images.length}
              maxPages={maxPages}
              conversionsRemaining={conversionsRemaining}
              onUpgrade={() => setShowProModal(true)}
            />
          )}

          {/* Image Upload */}
          <ImageUpload
            onImagesAdd={handleImagesAdd}
            maxPages={maxPages}
            currentCount={images.length}
            disabled={images.length >= maxPages}
          />

          {/* Thumbnail Gallery */}
          <ThumbnailGallery
            images={images}
            onReorder={handleReorder}
            onRemove={handleRemove}
          />

          {/* Controls */}
          {images.length > 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="w-full sm:w-64">
                  <CompressionControl level={compressionLevel} onChange={setCompressionLevel} />
                </div>

                <div className="flex items-center gap-3">
                  {isGenerating && (
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                      <span className="text-sm text-gray-500">{progress}%</span>
                    </div>
                  )}
                  <button
                    onClick={handleDownload}
                    disabled={!canGenerate}
                    className={`
                      flex items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold shadow-sm transition-all
                      ${canGenerate
                        ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98]'
                        : 'cursor-not-allowed bg-gray-200 text-gray-400'
                      }
                    `}
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    {isGenerating ? 'Generating...' : 'Download PDF'}
                  </button>
                </div>
              </div>

              {/* Status Message */}
              {statusMessage && (
                <div className="mt-3 text-center text-sm text-gray-600">{statusMessage}</div>
              )}
            </div>
          )}

          {/* Go Pro Banner (when no images) */}
          {images.length === 0 && !showProBanner && (
            <div className="text-center">
              <p className="text-xs text-gray-400">
                Free tier: {FREE_TIER.maxPages} pages per PDF, {FREE_TIER.maxConversionsPerDay} conversions/day
              </p>
              <button
                onClick={() => setShowProModal(true)}
                className="mt-2 text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                Upgrade for unlimited access &rarr;
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white/50 py-4 text-center text-xs text-gray-400">
        PDF Master Pro &mdash; Fast, intuitive PDF creation from your browser
      </footer>

      {/* Pro Modal */}
      {showProModal && <GoProCTA variant="modal" onClose={() => setShowProModal(false)} />}
    </div>
  );
}