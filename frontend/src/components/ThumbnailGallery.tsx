import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { ImageItem } from '../types';
import { ImagePreview } from './ImagePreview';

interface ThumbnailGalleryProps {
  images: ImageItem[];
  onReorder: (images: ImageItem[]) => void;
  onRemove: (id: string) => void;
}

function SortableThumbnail({ image, onRemove, onClick }: { image: ImageItem; onRemove: () => void; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: image.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group relative aspect-[3/4] overflow-hidden rounded-xl bg-gray-100 shadow-sm ring-1 ring-gray-200"
    >
      <img
        src={image.dataUrl}
        alt={image.name}
        className="h-full w-full cursor-pointer object-cover"
        onClick={onClick}
      />
      <div
        {...attributes}
        {...listeners}
        className="absolute left-1 top-1 cursor-grab rounded-md bg-white/80 p-1 text-gray-500 opacity-0 shadow-sm transition-opacity group-hover:opacity-100 active:cursor-grabbing"
      >
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 6h2v2H8V6zm6 0h2v2h-2V6zM8 11h2v2H8v-2zm6 0h2v2h-2v-2zm-6 5h2v2H8v-2zm6 0h2v2h-2v-2z" />
        </svg>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onRemove(); }}
        className="absolute right-1 top-1 rounded-full bg-white/80 p-1 text-red-500 opacity-0 shadow-sm transition-opacity hover:bg-red-500 hover:text-white group-hover:opacity-100"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100">
        <p className="truncate text-xs text-white">{image.name}</p>
      </div>
    </div>
  );
}

export function ThumbnailGallery({ images, onReorder, onRemove }: ThumbnailGalleryProps) {
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [previewName, setPreviewName] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = images.findIndex((img) => img.id === active.id);
    const newIndex = images.findIndex((img) => img.id === over.id);

    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = [...images];
    const [moved] = reordered.splice(oldIndex, 1);
    reordered.splice(newIndex, 0, moved);
    onReorder(reordered);
  };

  if (images.length === 0) return null;

  return (
    <>
      <div>
        <h2 className="mb-3 text-sm font-semibold text-gray-700">
          Pages ({images.length})
        </h2>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={images.map((img) => img.id)} strategy={verticalListSortingStrategy}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {images.map((image) => (
                <SortableThumbnail
                  key={image.id}
                  image={image}
                  onRemove={() => onRemove(image.id)}
                  onClick={() => {
                    setPreviewSrc(image.dataUrl);
                    setPreviewName(image.name);
                  }}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      {previewSrc && (
        <ImagePreview
          src={previewSrc}
          name={previewName}
          onClose={() => setPreviewSrc(null)}
        />
      )}
    </>
  );
}