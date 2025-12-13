"use client";

import React, { useState, useRef, useEffect } from "react";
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
  const isNarrow = span?.width === 1; // 1x2 layout
  const isWide = span?.width === 2 && span?.height === 1; // 2x1 layout
  const isConstrained = isNarrow || isWide; // Either narrow or wide layout

  const [interactionFeedback, setInteractionFeedback] = useState<string | null>(null);
  const feedbackTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const stepFrequencyWithFeedback = (amount: number, direction: string) => {
    // Immediate visual feedback (< 0.25s) - Principle: Provide quick responses
    setInteractionFeedback(direction === "left" ? "Tuning down..." : "Tuning up...");
    if (feedbackTimeoutRef.current) {
      clearTimeout(feedbackTimeoutRef.current);
    }
    feedbackTimeoutRef.current = setTimeout(() => {
      setInteractionFeedback(null);
    }, 250);
    
    stepFrequency(amount);
  };

  useEffect(() => {
    return () => {
      if (feedbackTimeoutRef.current) {
        clearTimeout(feedbackTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div
      className={`
        w-full h-full rounded-2xl
        flex flex-col items-center select-none overflow-hidden
        border border-cyan-200/10 dark:border-cyan-200/10 border-cyan-600/30
        shadow-[0_0_25px_rgba(0,255,255,0.05)] dark:shadow-[0_0_25px_rgba(0,255,255,0.05)] shadow-cyan-500/10
        bg-gradient-to-b from-white via-cyan-50/50 to-white dark:from-black dark:via-[#020617] dark:to-black
        text-cyan-700 dark:text-cyan-300
        ${isConstrained ? "p-3 justify-center" : isSmall ? "p-4 justify-center" : "p-6 justify-between"}
      `}
    >
      {/* Header - Principle: Keep information glanceable */}
      <div className={`flex items-center w-full ${isConstrained ? "mb-1" : "mb-2"} shrink-0`}>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-cyan-600 dark:bg-cyan-400 shadow-[0_0_4px_rgba(0,255,255,0.5)] dark:shadow-[0_0_4px_rgba(0,255,255,0.5)]"></div>
          <span className={`${isConstrained ? "text-[10px]" : isSmall ? "text-xs" : "text-sm"} font-bold text-cyan-700 dark:text-cyan-300 tracking-wider`}>RADIO</span>
        </div>
      </div>

      {/* Interaction Feedback - Principle: Provide quick responses */}
      {interactionFeedback && (
        <div className={`${isConstrained ? "text-[10px]" : isSmall ? "text-xs" : "text-sm"} text-cyan-600 dark:text-cyan-400 ${isConstrained ? "mb-1" : "mb-2"} text-center transition-opacity duration-200 shrink-0`}>
          {interactionFeedback}
        </div>
      )}

      {/* Main Frequency Display - Principle: Convey tasks & states at a glance, readable in 2 seconds */}
      <div
        className={`
          font-[Digital-7] font-bold
          flex items-center justify-center relative
          text-cyan-800 dark:text-cyan-300
          drop-shadow-[0_0_8px_rgba(0,255,255,0.5)]
          ${isConstrained ? "text-3xl tracking-[0.1em]" : isSmall ? "text-5xl tracking-[0.15em]" : "text-8xl tracking-[0.25em]"}
          ${isConstrained ? "flex-1 min-h-0" : ""}
        `}
      >
        <span className="whitespace-nowrap">
          {frequency.toFixed(1)}
          <span
            className={`ml-1 opacity-70 ${isConstrained ? "text-lg" : isSmall ? "text-2xl" : "text-3xl"}`}
          >
            MHz
          </span>
        </span>
      </div>

      {/* Controls - Principle: Use one-handed gestures, Make buttons large and easy to click */}
      <div className={`flex shrink-0 ${isConstrained ? "gap-3 mt-1" : isSmall ? "gap-4 mt-2" : "gap-8 mt-4"}`}>
        <button
          onClick={() => stepFrequencyWithFeedback(-0.2, "left")}
          className={`
            ${isConstrained ? "w-10 h-10" : isSmall ? "w-12 h-12" : "w-16 h-16"}
            rounded-full
            bg-cyan-100/50 dark:bg-cyan-500/10
            border border-cyan-400/40 dark:border-cyan-300/20
            hover:bg-cyan-200/50 dark:hover:bg-cyan-500/20
            active:scale-95
            transition-all
            flex items-center justify-center
            text-cyan-800 dark:text-cyan-300
          `}
          aria-label="Tune down"
        >
          <ChevronLeft size={isConstrained ? 18 : isSmall ? 20 : 28} />
        </button>

        <button
          onClick={() => stepFrequencyWithFeedback(+0.2, "right")}
          className={`
            ${isConstrained ? "w-10 h-10" : isSmall ? "w-12 h-12" : "w-16 h-16"}
            rounded-full
            bg-cyan-100/50 dark:bg-cyan-500/10
            border border-cyan-400/40 dark:border-cyan-300/20
            hover:bg-cyan-200/50 dark:hover:bg-cyan-500/20
            active:scale-95
            transition-all
            flex items-center justify-center
            text-cyan-800 dark:text-cyan-300
          `}
          aria-label="Tune up"
        >
          <ChevronRight size={isConstrained ? 18 : isSmall ? 20 : 28} />
        </button>
      </div>

      {/* Preset Buttons — only show when there's enough space - Principle: Use one-handed gestures */}
      {span?.width === 2 && span?.height !== 1 && (
        <div className="flex gap-3 mt-4 shrink-0 flex-wrap justify-center">
          {presetStations.map((st, i) => (
            <button
              key={i}
              onClick={() => {
                setInteractionFeedback(`Tuning to ${st.toFixed(1)}...`);
                if (feedbackTimeoutRef.current) {
                  clearTimeout(feedbackTimeoutRef.current);
                }
                feedbackTimeoutRef.current = setTimeout(() => {
                  setInteractionFeedback(null);
                }, 250);
                setFrequency(st);
              }}
              className={`
                px-4 py-2 rounded-lg border-2
                font-semibold text-sm
                transition-all active:scale-95
                ${
                  frequency === st
                    ? "bg-cyan-500/40 dark:bg-cyan-500/30 border-cyan-600/60 dark:border-cyan-400/50 text-cyan-900 dark:text-cyan-100"
                    : "bg-cyan-100/50 dark:bg-cyan-500/10 border-cyan-400/40 dark:border-cyan-300/20 text-cyan-800 dark:text-cyan-300 hover:bg-cyan-200/50 dark:hover:bg-cyan-500/20"
                }
              `}
              aria-label={`Preset ${i + 1}: ${st.toFixed(1)} MHz`}
            >
              {st.toFixed(1)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
