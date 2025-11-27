"use client";

import React, { useRef, useState, useEffect } from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { SpotifyItem } from "./Items/SpotifyItem";
import { MeteorologicalItem } from "./Items/MeteorologicalItem";
import { NavigationItem } from "./Items/NavigationItem";
import { ClockItem } from "./Items/ClockItem";
import { AnalogClockItem } from "./Items/AnalogClockItem";
import { SpeedometerItem } from "./Items/SpeedometerItem";
import { ItemContainer } from "./Items/ItemContainer";
import { ComponentData } from "../models/ComponentData";
import { FuelGaugeItem } from "./Items/FuelGaugeItem";
import { TemperatureItem } from "./Items/TemperatureItem";

export function ComponentItem({
  component
}: {
  component: ComponentData;
}) {
  return (
    <div
      className="w-full h-full overflow-hidden border border-orange-500 p-4 flex items-center justify-center select-none text-white bg-gray-800 rounded-md hover:bg-gray-700 transition-colors"
    >
      <div className="text-center">
        <div className="text-2xl mb-2">📦</div>
        <div className="text-sm font-medium">{component.label}</div>
      </div>
    </div>
  );
}


// TODO : put all these maps in a json
const componentMap: Record<string, React.FC<{ component: ComponentData }>> = {
  spotify: SpotifyItem,
  meteorological: MeteorologicalItem,
  comp3: NavigationItem,
  clock1: ClockItem,
  analogClock : AnalogClockItem,
  speed: SpeedometerItem,
  fuel: FuelGaugeItem,
  temp : TemperatureItem
};

interface PaletteProps {
  components: ComponentData[];
}

export default function Palette({ components }: PaletteProps) {
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);

  // Check scroll position and update navigation state
  const updateScrollState = () => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    setCanScrollLeft(container.scrollLeft > 0);
    setCanScrollRight(
      container.scrollLeft < container.scrollWidth - container.clientWidth
    );
  };

  // Update scroll state on mount and when components change
  useEffect(() => {
    updateScrollState();
    const container = carouselRef.current;
    if (container) {
      container.addEventListener("scroll", updateScrollState);
      return () => container.removeEventListener("scroll", updateScrollState);
    }
  }, [components]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" && canScrollLeft) {
        event.preventDefault();
        scroll("left");
      } else if (event.key === "ArrowRight" && canScrollRight) {
        event.preventDefault();
        scroll("right");
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [canScrollLeft, canScrollRight]);

  const scroll = (direction: "left" | "right") => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const itemWidth = 200; // Approximate width of each item including gap
    const scrollAmount = itemWidth * 2; // Scroll by 2 items at a time
    
    container.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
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

  const handleComponentClick = (componentId: string) => {
    setSelectedComponent(selectedComponent === componentId ? null : componentId);
  };

  return (
    <div className="relative w-full h-full flex justify-center items-center bg-gray-900/50 backdrop-blur-sm border-t border-gray-700">
      {/* Navigation arrows */}
      <button
        onClick={() => scroll("left")}
        disabled={!canScrollLeft}
        aria-label="Scroll left"
        className={`absolute left-4 top-1/2 z-20 -translate-y-1/2 p-2 rounded-full transition-all ${
          canScrollLeft
            ? "text-white hover:bg-white/10 bg-white/5"
            : "text-gray-500 cursor-not-allowed"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <button
        onClick={() => scroll("right")}
        disabled={!canScrollRight}
        aria-label="Scroll right"
        className={`absolute right-4 top-1/2 z-20 -translate-y-1/2 p-2 rounded-full transition-all ${
          canScrollRight
            ? "text-white hover:bg-white/10 bg-white/5"
            : "text-gray-500 cursor-not-allowed"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Carousel */}
      <div
        ref={carouselRef}
        // px-20 ?
        className="flex items-center  h-full justify-around gap-6 px-20  w-full snap-x snap-mandatory scroll-smooth  scrollbar-hide"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {components.map((comp, index) => {
          let Comp = componentMap[comp.id];
          if (!Comp) Comp = ComponentItem;

          return (
            <ItemContainer key={index.toString()} component={comp} wrapped={Comp} />
            // <div
            //   key={comp.id}
            //   className={`flex-shrink-0 snap-center flex flex-col items-center justify-center transition-all duration-200 ${
            //     isSelected ? "scale-105" : "hover:scale-102"
            //   }`}
            //   style={sizeStyle}
            // >
            //   <div
            //     className={`relative cursor-pointer transition-all duration-200 ${
            //       isSelected ? "ring-2 ring-blue-400 ring-offset-2 ring-offset-gray-900" : ""
            //     }`}
            //     onClick={() => handleComponentClick(comp.id)}
            //   >
            //     <Comp
            //       id={comp.id}
            //       label={comp.label}
            //       x={comp.width}
            //       y={comp.height}
            //     />
            //     {/* {isSelected && (
            //       <div className="absolute -top-2 -right-2 w-4 h-4 bg-blue-400 rounded-full flex items-center justify-center">
            //         <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
            //           <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            //         </svg>
            //       </div>
            //     )} */}
            //   </div>
              
            //   <div className="mt-2 text-center">
            //   {/* Component info */}
            //     <div className="text-white text-xs font-medium">{comp.label}</div>
            //     <div className="text-gray-400 text-xs">{comp.width}×{comp.height}</div>
            //   </div>
            // </div>
          );
        })}
      </div>

      {/* TODO */}
      
      {/* Scroll indicators
      <div className="flex justify-center gap-2 pb-4">
        {Array.from({ length: Math.ceil(components.length / 3) }).map((_, index) => (
          <div
            key={index}
            className={`w-2 h-2 rounded-full transition-colors ${
              index === currentIndex ? "bg-blue-400" : "bg-gray-600"
            }`}
          />
        ))}
      </div> */}
    </div>
  );
}
