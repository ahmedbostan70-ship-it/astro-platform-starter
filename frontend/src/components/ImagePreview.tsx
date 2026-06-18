import React from 'react';

interface ImagePreviewProps {
  src: string;
  name: string;
  onClose: () => void;
}

export function ImagePreview({ src, name, onClose }: ImagePreviewProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] max-w-[90vw] overflow-hidden rounded-xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <span className="truncate text-sm font-medium text-gray-700">{name}</span>
          <button
            onClick={onClose}
            className="ml-4 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <img
          src={src}
          alt={name}
          className="max-h-[80vh] max-w-full object-contain"
        />
      </div>
    </div>
  );
}