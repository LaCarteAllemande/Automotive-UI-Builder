import React from "react";

interface BigCellProps {
  row: number;
  col: number;
  cell: any;
  span : any
}

export const BigCell: React.FC<BigCellProps> = ({ row, col, cell, span }) => {
  return (
    <div
      className="bg-[#121212] text-white rounded-2xl border border-white/10 p-4 flex flex-col justify-between shadow-lg"
      style={{
        gridColumnEnd: span ? `span ${span.width}` : undefined,
        gridRowEnd: span ? `span ${span.height}` : undefined,
      }}
    >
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
