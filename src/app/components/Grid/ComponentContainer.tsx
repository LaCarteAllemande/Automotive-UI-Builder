"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Cell } from "../models/Cell";
import { X } from "lucide-react";

interface ComponentContainerProps {
  component: React.ComponentType<{ span: { width: number; height: number } }>;
  id: string;
  cell: Cell;
  row: number;
  col: number;
  span: { width: number; height: number };
  onRemove: () => void;
}

export const ComponentContainer: React.FC<ComponentContainerProps> = ({
  component,
  id,
  row,
  col,
  cell,
  span,
  onRemove,
}) => {
  const [isDragging] = React.useState(false);

  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: `draggable-${id}-${row}-${col}`,
    data: {
      type: "existing-component",
      fromRow: row,
      fromCol: col,
      component : component
    },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition: transform ? "none" : "transform 200ms ease",
    touchAction: "none" as const,
    opacity: isDragging ? 0.5 : 1,
  };

  const SpecificComponent = component;

  return (
    <div
      ref={setNodeRef}
      style={{
        gridColumnEnd: span ? `span ${span.width}` : undefined,
        gridRowEnd: span ? `span ${span.height}` : undefined,
        ...style,
      }}
      className="relative group cursor-grab active:cursor-grabbing"
      {...listeners}
      {...attributes}
    >
      {/* Trash icon (visible on hover) */}
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation(); // Prevent interfering with drag
            onRemove();
          }}
          className="z-100 absolute top-2 right-2 p-1 rounded-sm border-1 border-white/75 opacity-0 text-white delay-400 group-hover:opacity-100 transition-opacity  hover:bg-gray-100/25"
        >
          <X size={16} />
        </button>
      )}

      <SpecificComponent span={span} />
    </div>
  );
};
