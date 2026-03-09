'use client';

import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { GifFrame } from '@/lib/types';
import { FrameItem } from './FrameItem';
import { Film } from 'lucide-react';

interface FrameListProps {
  frames: GifFrame[];
  onReorder: (sourceIndex: number, destIndex: number) => void;
  onRemove: (id: string) => void;
}

export function FrameList({ frames, onReorder, onRemove }: FrameListProps) {
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    if (result.destination.index === result.source.index) return;
    onReorder(result.source.index, result.destination.index);
  };

  if (frames.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-6 text-muted-foreground">
        <Film className="h-6 w-6" />
        <p className="text-sm">Nenhum frame adicionado</p>
      </div>
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="frames" direction="horizontal">
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="flex flex-row gap-2 overflow-x-auto pb-2 min-h-[6rem]"
          >
            {frames.map((frame, index) => (
              <Draggable key={frame.id} draggableId={frame.id} index={index}>
                {(draggableProvided) => (
                  <FrameItem
                    frame={frame}
                    index={index}
                    onRemove={onRemove}
                    dragHandleProps={draggableProvided.dragHandleProps}
                    draggableProps={draggableProvided.draggableProps}
                    innerRef={draggableProvided.innerRef}
                  />
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}
