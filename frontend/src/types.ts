export interface ImageItem {
  id: string;
  file: File;
  dataUrl: string;
  name: string;
}

export type CompressionLevel = 'low' | 'medium' | 'high';

export interface CompressionConfig {
  level: CompressionLevel;
  maxSizeMB: number;
  maxWidthOrHeight: number;
  quality: number;
}

export const COMPRESSION_PRESETS: Record<CompressionLevel, CompressionConfig> = {
  low: {
    level: 'low',
    maxSizeMB: 2,
    maxWidthOrHeight: 1920,
    quality: 0.7,
  },
  medium: {
    level: 'medium',
    maxSizeMB: 1,
    maxWidthOrHeight: 1280,
    quality: 0.5,
  },
  high: {
    level: 'high',
    maxSizeMB: 0.5,
    maxWidthOrHeight: 1024,
    quality: 0.3,
  },
};

export const FREE_TIER = {
  maxPages: 10,
  maxConversionsPerDay: 3,
};

export const PRO_TIER = {
  maxPages: Infinity,
  maxConversionsPerDay: Infinity,
};