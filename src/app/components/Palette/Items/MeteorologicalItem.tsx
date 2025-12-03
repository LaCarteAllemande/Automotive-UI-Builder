"use client";

import React from "react";
import { ItemInterface } from "../../models/ItemInterface";

export const MeteorologicalItem: React.FC<ItemInterface> = () => (
  <div className="h-35 w-25 bg-gradient-to-b from-black/20 via-slate-900/20 to-slate-950/20  text-white rounded-lg flex flex-col justify-center items-center cursor-grab active:cursor-grabbing shadow-md select-none"
  >
        {/* Icon */}
        <div className="flex-1 flex flex-col items-center justify-center">
          <svg
            className="w-15 h-15 mb-3"
            viewBox="0 0 64 64"
            fill="none"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="42" cy="18" r="6" stroke="rgba(0,200,255,0.8)" />
            <path
              d="M22 38c0-5 4-9 9-9h1c7 0 13 6 13 13s-6 13-13 13H22c-5 0-9-4-9-9s4-8 9-8z"
              stroke="rgba(255,255,255,0.85)"
            />
          </svg>


        </div>


        <div className="text-sm mb-4 font-light text-cyan-300 drop-shadow-glow">
            {`0°C`}
          </div>

          
  </div>
)
