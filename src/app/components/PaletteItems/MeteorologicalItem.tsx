"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

interface Props {
  id: string;
  label: string;
  x: number;
  y: number;
}

export function MeteorologicalItem({ id, label, x, y }: Props) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition: transform ? "none" : "transform 200ms ease",
    touchAction: "none",
  };  

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={style}
      className="w-48 h-24 border border-sky-400 bg-gradient-to-r from-sky-600 to-blue-500 text-white rounded-lg flex flex-col justify-center items-center cursor-grab active:cursor-grabbing shadow-md select-none"
    >
      <div className="text-sm font-semibold">{label}</div>
      <div className="text-xs opacity-80">Meteorological (2×1)</div>
      <div className="mt-1 flex items-center gap-2 text-[10px] opacity-90">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-3 h-3"
        >
          <path d="M3 12h3l3 9 4-18 3 9h4" />
        </svg>
        <span>Temp: 22°C</span>
      </div>
    </div>
  );
}
