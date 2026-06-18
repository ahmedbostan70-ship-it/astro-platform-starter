import React, { useCallback, useRef, useState } from 'react';
import type { ImageItem } from '../types';

interface ImageUploadProps {
  onImagesAdd: (images: ImageItem[]) => void;
  maxPages: number;
  currentCount: number;
  disabled: boolean;
}

export function ImageUpload({ onImagesAdd, maxPages, currentCount, disabled }: ImageUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback(
    (files: FileList | File[]) => {
      const remaining = maxPages - currentCount;
      if (remaining <= 0) return;

      const acceptedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'];
      const validFiles: File[] = [];

      for (const file of Array.from(files).slice(0, remaining)) {
        if (acceptedTypes.includes(file.type)) {
          validFiles.push(file);
        }
      }

      if (validFiles.length === 0) return;

      const readers = validFiles.map((file) => {
        return new Promise<ImageItem>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => {
            resolve({
              id: crypto.randomUUID(),
              file,
              dataUrl: reader.result as string,
              name: file.name,
            });
          };
          reader.readAsDataURL(file);
        });
      });

      Promise.all(readers).then(onImagesAdd);
    },
    [onImagesAdd, maxPages, currentCount],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      if (disabled) return;
      processFiles(e.dataTransfer.files);
    },
    [processFiles, disabled],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const handleClick = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
      e.target.value = '';
    }
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={handleClick}
      className={`
        relative cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-all
        ${disabled ? 'cursor-not-allowed opacity-50' : 'hover:border-blue-400 hover:bg-blue-50/50'}
        ${isDragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        multiple
        className="hidden"
        onChange={handleFileChange}
        disabled={disabled}
      />

      <div className="flex flex-col items-center gap-3">
        <div className="rounded-full bg-blue-100 p-3">
          <svg className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-700">
            {disabled ? 'Limit reached' : 'Drop images here or click to browse'}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            PNG, JPG, WebP, GIF &mdash; {currentCount}/{maxPages} pages used
          </p>
        </div>
      </div>
    </div>
  );
}