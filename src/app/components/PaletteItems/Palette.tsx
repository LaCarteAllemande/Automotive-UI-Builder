"use client";

import React, { useRef } from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { SpotifyItem } from "./SpotifyItem";
import { MeteorologicalItem } from "./MeteorologicalItem";

function ComponentItem({
  id,
  label,
  x,
  y,
}: {
  id: string;
  label: string;
  x: number;
  y: number;
}) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });

  const style = {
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
      className="border border-orange-500 p-4 cursor-grab active:cursor-grabbing select-none text-white bg-gray-800 rounded-md"
    >
      {label}
    </div>
  );
}

interface ComponentData {
  id: string;
  label: string;
  width: number;
  height: number;
}

const componentMap: Record<string, React.FC<any>> = {
  spotify: SpotifyItem,
  meteorological: MeteorologicalItem,
};

interface PaletteProps {
  components: ComponentData[];
}

export default function Palette({ components }: PaletteProps) {
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const scroll = (direction: "left" | "right") => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const amount = Math.floor(container.clientWidth * 0.75);
    container.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  // compute a size class based on width & height ratio
  const getSizeStyle = (width: number, height: number) => {
    const baseSize = 80; // base pixel unit for 1x1 items
    return {
      width: `${baseSize * width}px`,
      height: `${baseSize * height}px`,
    };
  };

  return (
    <div className="relative w-full">
      {/* Left arrow */}
      <button
        onClick={() => scroll("left")}
        aria-label="Scroll left"
        className="absolute left-4 top-1/2 z-20 -translate-y-1/2"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 w-10 text-white drop-shadow-lg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Carousel */}
      <div
        ref={carouselRef}
        className="flex justify-center items-center no-scrollbar gap-8 px-20 py-8 w-full snap-x snap-mandatory scroll-smooth "
      >
        {components.map((comp) => {
          let Comp = componentMap[comp.id];
          if (!Comp) Comp = ComponentItem;

          const sizeStyle = getSizeStyle(comp.width, comp.height);

          return (
            <div
              key={comp.id}
              className="flex-shrink-0 snap-center flex items-center justify-center"
              style={sizeStyle}
            >
              <Comp
                id={comp.id}
                label={comp.label}
                x={comp.width}
                y={comp.height}
              />
            </div>
          );
        })}
      </div>

      {/* Right arrow */}
      <button
        onClick={() => scroll("right")}
        aria-label="Scroll right"
        className="absolute right-4 top-1/2 z-20 -translate-y-1/2"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 w-10 text-white drop-shadow-lg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}
