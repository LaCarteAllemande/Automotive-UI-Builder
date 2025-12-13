"use client";

import { useDroppable } from "@dnd-kit/core";
import { useEffect } from "react";

interface GridCellProps {
  row: number;
  col: number;
  span?: { width: number; height: number }; // component size for spanning
  onHover?: (row: number, col: number) => void;
  isHighlighted?: boolean;
  isInvalid?: boolean;
  displayCell : boolean
}

export interface DroppableData {
  row: number;
  col: number;
}

export default function GridCell({
  row,
  col,
  span,
  onHover,
  isHighlighted,
  isInvalid,
  displayCell
}: GridCellProps) {
  // Each cell has a unique droppable id
  const { setNodeRef, isOver } = useDroppable({
    id: `cell-${row}-${col}`,
    data: { row, col },
  });

  // Call onHover when hovered
  useEffect(() => {
    if (isOver && onHover) {
      onHover(row, col);
    }
  }, [isOver, onHover, row, col]);

  return (
    <div
      ref={setNodeRef}
      id={`cell-${row}-${col}`}
      style={{
        width: "100%",
        height: "100%",
        minHeight: "60px",
        gridColumnEnd: span ? `span ${span.width}` : undefined,
        gridRowEnd: span ? `span ${span.height}` : undefined,
      }}
      className={`border border-gray-700 flex items-center justify-center transition-all duration-150 ${
        isInvalid
          ? "bg-red-600"
          : isHighlighted
          ? "bg-emerald-500"
          : "bg-gray-800"
      }
      ${displayCell ? "opacity-100": "opacity-0"}
      `}
      
    >
        <div className="text-white text-sm select-none"></div>
    </div>
  );
}
