"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Radio } from "lucide-react";
import { ComponentInterface } from "../models/ComponentInterface";

const presetStations = [90.1, 93.7, 98.3, 102.4, 106.7];

export const RadioComponent: React.FC<ComponentInterface> = ({ span }) => {
  const [frequency, setFrequency] = useState(98.3);
  const [size, setSize] = useState({ width: 300, height: 200 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Measure container and update size
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setSize({ width, height });
      }
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    return () => resizeObserver.disconnect();
  }, []);

  const stepFrequency = (amount: number) => {
    let next = frequency + amount;
    if (next < 87.5) next = 108;
    if (next > 108) next = 87.5;
    setFrequency(parseFloat(next.toFixed(1)));
  };

  // Scale based on container dimensions
  const scale = Math.min(size.width / 300, size.height / 200);
  const isCompact = size.height < 150;

  // Scaled values
  const frequencyFontSize = Math.max(24, 48 * scale);
  const mhzFontSize = Math.max(12, 16 * scale);
  const iconSize = Math.max(16, 24 * scale);
  const buttonSize = Math.max(32, 44 * scale);
  const headerIconSize = Math.max(14, 18 * scale);
  const headerFontSize = Math.max(10, 14 * scale);
  const padding = Math.max(12, 20 * scale);

  // Check if there's enough space for presets
  const showPresets = span?.width === 2 && !isCompact && size.width >= 280 && size.height >= 200;

  return (
    <div
      ref={containerRef}
      className="w-full h-full rounded-2xl flex flex-col items-center justify-center select-none border border-cyan-200/10 shadow-[0_0_20px_rgba(0,255,255,0.05)] bg-gradient-to-b from-black via-[#020617] to-black text-cyan-300 overflow-hidden"
      style={{ padding }}
    >
      {/* Header */}
      {!isCompact && (
        <div className="flex justify-between items-center w-full mb-2">
          <div className="flex items-center gap-2 text-cyan-400" style={{ fontSize: headerFontSize }}>
            <Radio size={headerIconSize} />
            <span className="tracking-wider opacity-80">RADIO</span>
          </div>
        </div>
      )}

      {/* Main Frequency Display */}
      <div
        className={`${showPresets ? '' : 'flex-1'} flex items-center justify-center relative text-shadow-cyan`}
        style={{ fontSize: frequencyFontSize, letterSpacing: `${0.15 * scale}em` }}
      >
        {!isCompact && (
          <div
            className="absolute rounded-full blur-3xl opacity-20 bg-cyan-500/50"
            style={{
              width: frequencyFontSize * 3,
              height: frequencyFontSize * 2,
            }}
          />
        )}

        <span className="font-[Digital-7]">{frequency.toFixed(1)}</span>

        <span
          className="ml-2 opacity-60"
          style={{ fontSize: mhzFontSize }}
        >
          MHz
        </span>
      </div>

      {/* Controls */}
      <div className="flex items-center" style={{ gap: isCompact ? 8 : 16 * scale, marginTop: 8 * scale }}>
        <button
          onClick={() => stepFrequency(-0.2)}
          className="icon-button flex items-center justify-center rounded-full border border-cyan-300/30 hover:border-cyan-300/60 transition"
          style={{ width: buttonSize, height: buttonSize }}
        >
          <ChevronLeft size={iconSize} />
        </button>

        <button
          onClick={() => stepFrequency(+0.2)}
          className="icon-button flex items-center justify-center rounded-full border border-cyan-300/30 hover:border-cyan-300/60 transition"
          style={{ width: buttonSize, height: buttonSize }}
        >
          <ChevronRight size={iconSize} />
        </button>
      </div>

      {/* Preset Buttons — hidden in compact mode or when too small */}
      {showPresets && (
        <div
          className="flex flex-wrap justify-center tracking-wider w-full"
          style={{
            gap: Math.min(8, 6 * scale),
            marginTop: Math.min(16, 12 * scale),
            fontSize: Math.max(9, Math.min(12, 11 * scale))
          }}
        >
          {presetStations.map((st, i) => (
            <button
              key={i}
              onClick={() => setFrequency(st)}
              className={`
                rounded-md border border-cyan-300/20
                hover:border-cyan-300/60 transition whitespace-nowrap
                ${frequency === st ? "bg-cyan-500/20 text-cyan-100" : "text-cyan-400/70"}
              `}
              style={{ padding: `${Math.min(4, 3 * scale)}px ${Math.min(10, 8 * scale)}px` }}
            >
              {st.toFixed(1)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
