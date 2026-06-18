import React from 'react';
import type { CompressionLevel } from '../types';

interface CompressionControlProps {
  level: CompressionLevel;
  onChange: (level: CompressionLevel) => void;
}

const LABELS: Record<CompressionLevel, { label: string; desc: string }> = {
  low: { label: 'Low', desc: 'Best quality, larger file' },
  medium: { label: 'Medium', desc: 'Balanced' },
  high: { label: 'High', desc: 'Smallest file, lower quality' },
};

export function CompressionControl({ level, onChange }: CompressionControlProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">Compression</label>
      <div className="flex gap-2">
        {(['low', 'medium', 'high'] as CompressionLevel[]).map((l) => (
          <button
            key={l}
            onClick={() => onChange(l)}
            className={`
              flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-all
              ${level === l
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-gray-600 ring-1 ring-gray-300 hover:bg-gray-50'
              }
            `}
            title={LABELS[l].desc}
          >
            {LABELS[l].label}
          </button>
        ))}
      </div>
      <p className="mt-1 text-xs text-gray-400">{LABELS[level].desc}</p>
    </div>
  );
}