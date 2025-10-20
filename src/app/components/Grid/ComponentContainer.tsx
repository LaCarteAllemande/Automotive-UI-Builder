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
}

export const ComponentContainer: React.FC<ComponentContainerProps> = ({
component,
  id,
  row,
  col,
  cell,
  span,
  onRemove
}) => {
  const [isDragging] = React.useState(false);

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
      {...listeners}
      {...attributes}
    >
        
      {/* Controls removed per requirements */}
      
      {<SpecificComponent span={span}/>}
    </div>
  );
};
