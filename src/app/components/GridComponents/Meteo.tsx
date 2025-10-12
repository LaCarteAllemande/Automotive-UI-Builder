"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

interface BigCellProps {
    row: number;
    col: number;
    cell: any;
    span : any
  }

export const MeteorologicalComponent: React.FC<BigCellProps> = ({ row, col, cell, span }) => {
//   const { attributes, listeners, setNodeRef, transform } = useDraggable({
//     id,
//     data: { type: "meteorological", id, label, x, y },
//   });

//   const style: React.CSSProperties = {
//     transform: CSS.Translate.toString(transform),
//     transition: transform ? "none" : "transform 200ms ease",
//     touchAction: "none",
//   };

  // Simple mock weather data (could be props or generated)
  const temp = "18°C";
  const condition = "Partly Cloudy";
  const humidity = "62%";
  const wind = "12 km/h";
  const label = "Weather"

  return (
    <div
    style={{
        gridColumnEnd: span ? `span ${span.width}` : undefined,
        gridRowEnd: span ? `span ${span.height}` : undefined,
      }}
      className=" p-3 rounded-xl bg-gradient-to-b from-black to-sky-950 text-white shadow-lg  select-none"
      aria-label="Meteorological Item"
    >
      <div className="flex flex-col h-full">
        {/* header */}
        <div className="flex items-center justify-between mb-2">
          <div className="text-sm font-semibold">{label}</div>
          <div className="text-xs opacity-90">{temp}</div>
        </div>

        {/* big icon + mini sparkline */}
        <div className="flex-1 flex flex-col justify-center items-center">
          {/* cloud + sun icon */}
          <svg className="w-16 h-16 mb-2" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g fill="white" opacity="0.95">
              <circle cx="44" cy="18" r="6" fill="rgba(255,255,255,0.95)"/>
              <path d="M20 36a8 8 0 0 1 8-8h1a12 12 0 1 1 0 24H20a8 8 0 0 1 0-16z" fill="rgba(255,255,255,0.9)"/>
            </g>
          </svg>

          {/* tiny sparkline (fake) */}
          <svg className="w-28 h-8" viewBox="0 0 100 30" preserveAspectRatio="none">
            <polyline fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="2" points="0,18 20,12 40,14 60,8 80,10 100,6" />
          </svg>
        </div>

        {/* footer stats */}
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <div className="flex flex-col">
            <span className="opacity-80">Condition</span>
            <span className="font-medium text-sm">{condition}</span>
          </div>
          <div className="flex flex-col text-right">
            <span className="opacity-80">Humidity</span>
            <span className="font-medium text-sm">{humidity}</span>
          </div>

          <div className="col-span-2 mt-1 flex items-center justify-between text-xs opacity-95">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12h3l3 9 4-18 3 9h4" />
              </svg>
              <span>Wind</span>
            </div>
            <div className="font-medium">{wind}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
