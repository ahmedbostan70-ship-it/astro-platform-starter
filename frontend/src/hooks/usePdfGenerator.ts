import { useState, useCallback } from 'react';
import { PDFDocument } from 'pdf-lib';
import type { ImageItem, CompressionLevel } from '../types';
import { COMPRESSION_PRESETS } from '../types';

export function usePdfGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);

  const compressImage = useCallback(
    async (file: File, level: CompressionLevel): Promise<Blob> => {
      // Dynamically import to avoid bundling issues
      const imageCompression = (await import('browser-image-compression')).default;
      const config = COMPRESSION_PRESETS[level];
      return imageCompression(file, {
        maxSizeMB: config.maxSizeMB,
        maxWidthOrHeight: config.maxWidthOrHeight,
        useWebWorker: true,
        fileType: file.type as 'image/jpeg' | 'image/png' | 'image/webp',
      });
    },
    [],
  );

  const generatePdf = useCallback(
    async (images: ImageItem[], compressionLevel: CompressionLevel): Promise<Blob> => {
      setIsGenerating(true);
      setProgress(0);

      try {
        const pdfDoc = await PDFDocument.create();
        const A4_WIDTH = 595.28; // points
        const A4_HEIGHT = 841.89;

        for (let i = 0; i < images.length; i++) {
          setProgress(Math.round((i / images.length) * 100));

          const image = images[i];

          // Compress if not already a data URL from compression
          let imageBytes: ArrayBuffer;
          if (compressionLevel !== 'low') {
            const compressed = await compressImage(image.file, compressionLevel);
            imageBytes = await compressed.arrayBuffer();
          } else {
            // Fetch from dataUrl
            const response = await fetch(image.dataUrl);
            imageBytes = await response.arrayBuffer();
          }

          const mimeType = image.file.type;

          let embeddedImage;
          if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') {
            embeddedImage = await pdfDoc.embedJpg(imageBytes);
          } else if (mimeType === 'image/png') {
            embeddedImage = await pdfDoc.embedPng(imageBytes);
          } else if (mimeType === 'image/webp') {
            // For webp, use PNG embedding as workaround (pdf-lib doesn't support webp directly)
            // Convert to PNG via canvas
            const bitmap = await createImageBitmap(new Blob([imageBytes], { type: 'image/webp' }));
            const canvas = document.createElement('canvas');
            canvas.width = bitmap.width;
            canvas.height = bitmap.height;
            const ctx = canvas.getContext('2d')!;
            ctx.drawImage(bitmap, 0, 0);
            bitmap.close();
            const pngBlob = await new Promise<Blob>((resolve) =>
              canvas.toBlob((b) => resolve(b!), 'image/png'),
            );
            const pngBytes = await pngBlob.arrayBuffer();
            embeddedImage = await pdfDoc.embedPng(pngBytes);
          } else {
            // Fallback: try PNG
            const response = await fetch(image.dataUrl);
            const fallbackBytes = await response.arrayBuffer();
            embeddedImage = await pdfDoc.embedPng(fallbackBytes);
          }

          const page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);

          const { width: imgWidth, height: imgHeight } = embeddedImage;
          const scale = Math.min(A4_WIDTH / imgWidth, A4_HEIGHT / imgHeight);
          const scaledW = imgWidth * scale;
          const scaledH = imgHeight * scale;
          const x = (A4_WIDTH - scaledW) / 2;
          const y = (A4_HEIGHT - scaledH) / 2;

          page.drawImage(embeddedImage, {
            x,
            y,
            width: scaledW,
            height: scaledH,
          });
        }

        setProgress(100);
        const pdfBytes = await pdfDoc.save();
        return new Blob([pdfBytes], { type: 'application/pdf' });
      } finally {
        setIsGenerating(false);
      }
    },
    [compressImage],
  );

  return { generatePdf, isGenerating, progress };
}