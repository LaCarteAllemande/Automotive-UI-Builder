"use client";

import React from "react";
import { ItemInterface } from "./ItemInterface";

export const MeteorologicalItem: React.FC<ItemInterface> = ({
  component
}) => (
  <div className="w-28 h-38 bg-gradient-to-b from-black to-blue-950 text-white rounded-lg flex flex-col justify-center items-center cursor-grab active:cursor-grabbing shadow-md select-none"
  >
    <div className="text-sm font-semibold">{component.label}</div>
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
)
