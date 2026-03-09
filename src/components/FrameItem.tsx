'use client';

import { X, GripVertical } from 'lucide-react';
import { DraggableProvidedDragHandleProps, DraggableProvidedDraggableProps } from '@hello-pangea/dnd';
import { GifFrame } from '@/lib/types';

interface FrameItemProps {
  frame: GifFrame;
  index: number;
  onRemove: (id: string) => void;
  dragHandleProps: DraggableProvidedDragHandleProps | null;
  draggableProps: DraggableProvidedDraggableProps;
  innerRef: (el: HTMLElement | null) => void;
}

export function FrameItem({
  frame,
  index,
  onRemove,
  dragHandleProps,
  draggableProps,
  innerRef,
}: FrameItemProps) {
  return (
    <div
      ref={innerRef}
      {...draggableProps}
      className="relative flex-shrink-0 w-24 rounded-lg overflow-hidden border border-border bg-muted group"
    >
      {/* Drag handle */}
      <div
        {...dragHandleProps}
        className="absolute top-1 left-1 z-10 p-0.5 rounded bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="h-3 w-3" />
      </div>

      {/* Frame number */}
      <div className="absolute top-1 right-6 z-10 text-xs font-bold bg-black/50 text-white rounded px-1">
        {index + 1}
      </div>

      {/* Remove button */}
      <button
        onClick={() => onRemove(frame.id)}
        className="absolute top-1 right-1 z-10 p-0.5 rounded bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/80"
      >
        <X className="h-3 w-3" />
      </button>

      {/* Thumbnail */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={frame.objectUrl}
        alt={`Frame ${index + 1}`}
        className="w-full h-20 object-cover"
        draggable={false}
      />
    </div>
  );
}
