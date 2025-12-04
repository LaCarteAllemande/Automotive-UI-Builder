"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Radio } from "lucide-react";
import { ComponentInterface } from "../models/ComponentInterface";

const presetStations = [90.1, 93.7, 98.3, 102.4, 106.7];

export const RadioComponent: React.FC<ComponentInterface> = ({ span }) => {
  const [frequency, setFrequency] = useState(98.3);

  const stepFrequency = (amount: number) => {
    let next = frequency + amount;
    if (next < 87.5) next = 108;
    if (next > 108) next = 87.5;
    setFrequency(parseFloat(next.toFixed(1)));
  };

  const isSmall = span?.height === 1;

  return (
    <div
      className={`
        w-full h-full rounded-2xl
        flex flex-col items-center  select-none
        border border-cyan-200/10
        shadow-[0_0_20px_rgba(0,255,255,0.05)]
        bg-gradient-to-b from-black via-[#020617] to-black
        text-cyan-300
        ${isSmall ? "p-4 justify-center " : "p-6 justify-between"}
      `}
    >
      {/* Header */}
      {!isSmall && (
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2 text-cyan-400 text-sm">
            <Radio size={18} />
            <span className="tracking-wider opacity-80">RADIO</span>
          </div>
        </div>
      )}

      {/* Main Frequency Display */}
      <div
        className={`
          font-[Digital-7]
          ${isSmall ? "text-4xl tracking-[0.15em]" : "text-7xl tracking-[0.25em]"}
          flex items-center justify-center relative text-shadow-cyan
        `}
      >
        {!isSmall && (
          <div
            className={`
              absolute w-[140%] h-[140%] 
              rounded-full blur-3xl opacity-20
              bg-cyan-500/50
            `}
          />
        )}

        {frequency.toFixed(1)}

        <span
          className={`ml-2 opacity-60 ${isSmall ? "text-xl" : "text-xl"}`}
        >
          MHz
        </span>
      </div>

      {/* Controls */}
      <div className={`flex ${isSmall ? " mt-1" : "gap-6 mt-4"}`}>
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
      </div>

      {/* Preset Buttons — hidden in small mode */}
      {span?.width === 2 && (
        <div className="flex gap-4 mt-6 text-sm tracking-wider">
          {presetStations.map((st, i) => (
            <button
              key={i}
              onClick={() => setFrequency(st)}
              className={`
                px-4 py-1 rounded-md border border-cyan-300/20
                hover:border-cyan-300/60 transition
                ${
                  frequency === st
                    ? "bg-cyan-500/20 text-cyan-100"
                    : "text-cyan-400/70"
                }
              `}
            >
              {st.toFixed(1)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
