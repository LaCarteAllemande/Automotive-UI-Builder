import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

interface BigCellProps {
  row: number;
  col: number;
  cell: any;
  span: any;
  onRemove?: () => void;
  onRelocate?: (toRow: number, toCol: number) => void;
}

export const BigCell: React.FC<BigCellProps> = ({ row, col, cell, span, onRemove, onRelocate }) => {
  const [showControls, setShowControls] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);

  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: `existing-${cell.id}-${row}-${col}`,
    data: {
      type: "existing-component",
      componentId: cell.id,
      width: cell.width,
      height: cell.height,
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

  return (
    <div
      ref={setNodeRef}
      className="bg-[#121212] text-white rounded-2xl border border-white/10 p-4 flex flex-col justify-between shadow-lg relative group cursor-grab active:cursor-grabbing"
      style={{
        gridColumnEnd: span ? `span ${span.width}` : undefined,
        gridRowEnd: span ? `span ${span.height}` : undefined,
        ...style,
      }}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
      {...listeners}
      {...attributes}
    >
      {/* Component Controls */}
      {showControls && onRemove && (
        <div className="absolute top-2 right-2 flex gap-1 z-10">
          <button
            onClick={onRemove}
            className="w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-xs font-bold transition-colors"
            title="Remove component"
          >
            ×
          </button>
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

      {/* Album Art */}
      <div className="w-full aspect-square rounded-xl overflow-hidden mb-3">
        <img
          src="https://i.scdn.co/image/ab67616d0000b273c2f59a6a6f5e232b7bcb37f9"
          alt="Album Art"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Track Info */}
      <div className="flex flex-col">
        <span className="text-sm font-semibold truncate">
          Blinding Lights
        </span>
        <span className="text-xs text-gray-400 truncate">The Weeknd</span>
      </div>

      {/* Player Controls */}
      <div className="flex items-center justify-between mt-3">
        <button className="text-gray-400 hover:text-white transition">
          ⏮
        </button>
        <button className="bg-green-500 hover:bg-green-400 text-black rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold">
          ▶
        </button>
        <button className="text-gray-400 hover:text-white transition">
          ⏭
        </button>
      </div>
    </div>
  );
};
