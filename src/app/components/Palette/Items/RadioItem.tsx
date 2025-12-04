"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Radio } from "lucide-react";
import { ItemInterface } from "../../models/ItemInterface";


export const RadioItem: React.FC<ItemInterface> = ({  }) => {
  const [frequency, setFrequency] = useState(92.4);
  return (
    <div
      className={`
        w-full h-full rounded-2xl
        flex flex-col items-center  select-none
        border border-cyan-200/10
        shadow-[0_0_20px_rgba(0,255,255,0.05)]
        bg-gradient-to-b from-black via-[#020617] to-black
        text-cyan-300
        p-8 justify-center
      `}
    >

      {/* Main Frequency Display */}
      <div
        className={`
          font-[Digital-7]
          text-4xl tracking-[0.15em]
          flex items-center justify-center relative text-shadow-cyan
        `}
      >
        {
          <div
            className={`
              absolute w-[140%] h-[140%] 
              rounded-full blur-3xl opacity-20
              bg-cyan-500/50
            `}
         />
        }

        {frequency.toFixed(1)}

        <span
          className={`ml-2 opacity-60 text-lg`}
        >
          MHz
        </span>
      </div>

      {/* Controls */}
      {/* <div className={`flex ${isSmall ? " mt-1" : "gap-6 mt-4"}`}>
        <button
          onClick={() => stepFrequency(-0.2)}
          className={`
            icon-button
            ${isSmall ? "scale-75 h-10 w-10" : ""}
          `}
        >
          <ChevronLeft size={isSmall ? 18 : 28} />
        </button>

        <button
          onClick={() => stepFrequency(+0.2)}
          className={`
            icon-button
            ${isSmall ? "scale-75 h-10 w-10" : ""}
          `}
        >
          <ChevronRight size={isSmall ? 18 : 28} />
        </button>
      </div> */}

    </div>
  );
};
