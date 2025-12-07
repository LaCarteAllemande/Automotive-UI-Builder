"use client";

import React, { useState } from "react";
import { ItemInterface } from "../../models/ItemInterface";


export const RadioItem: React.FC<ItemInterface> = ({  }) => {
  const [frequency, setFrequency] = useState(92.4);
  return (
    <div
      className={`
        w-full h-full 
        flex flex-col items-center  select-none
        shadow-[0_0_20px_rgba(0,255,255,0.05)]
        bg-gradient-to-b from-black/20 via-[#020617]/20 to-black/20
        text-cyan-300
        p-8 justify-center
      `}
    >

      {/* Main Frequency Display */}
      <div
        className={`
          font-[Digital-7]
          text-3xl tracking-[0.15em]
          flex items-center justify-center relative text-shadow-cyan
        `}
      >
        {
          <div
            className={`
              absolute 
               blur-3xl opacity-20
              bg-cyan-500/40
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


    </div>
  );
};
