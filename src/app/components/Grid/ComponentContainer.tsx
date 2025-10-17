"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Cell } from "../models/Cell";

interface ComponentContainerProps {
    component : React.ComponentType<{span : { width: number, height: number }}>;
  id: string;
  cell : Cell;
  row: number;
  col: number;
  span: { width: number; height: number };
  onRemove?: () => void;
  onRelocate?: (toRow: number, toCol: number) => void;
}

export const ComponentContainer: React.FC<ComponentContainerProps> = ({
component,
  id,
  row,
  col,
  cell,
  span,
  onRemove,
  onRelocate
}) => {
  const [showControls, setShowControls] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);

  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: `draggable-${id}-${row}-${col}`,
    data: {
      type: "existing-component",
      fromRow: row,
      fromCol: col,
    },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition: transform ? "none" : "transform 200ms ease",
    touchAction: "none",
    opacity: isDragging ? 0.5 : 1,
  };
  const SpecificComponent = component
  return (
    <div
      ref={setNodeRef}
      style={{
        gridColumnEnd: span ? `span ${span.width}` : undefined,
        gridRowEnd: span ? `span ${span.height}` : undefined,
        ...style,
      }}
      className="relative group cursor-grab active:cursor-grabbing"
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
      {...listeners}
      {...attributes}
    >
        
      {/* Overlay Controls */}
      {showControls && (onRemove || onRelocate) && (
        <div className="absolute top-2 right-2 flex gap-1 z-10">
          {onRemove && (
            <button
              onClick={onRemove}
              className="w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-xs font-bold transition-colors"
              title="Remove component"
            >
              ×
            </button>
          )}
          {onRelocate && (
            <button
              className="w-6 h-6 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold transition-colors"
              title="Move component"
            >
              ↕
            </button>
          )}
        </div>
      )}
      
      {<SpecificComponent span={span}/>}
    </div>
  );
};
