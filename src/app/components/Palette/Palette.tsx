"use client";

import React, { useRef, useState, useEffect } from "react";
import { SpotifyItem } from "./Items/SpotifyItem";
import { MeteorologicalItem } from "./Items/MeteorologicalItem";
import { NavigationItem } from "./Items/NavigationItem";
import { ClockItem } from "./Items/ClockItem";
import { ItemContainer } from "./Items/ItemContainer";
import { ComponentData } from "../models/ComponentData";
import {getPaletteItem} from "../../utils/ItemRegistery"

import { ItemInterface } from "../models/ItemInterface";


interface PaletteProps {
  components: ComponentData[];
}

export default function Palette({ components }: PaletteProps) {
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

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
    console.log("state changed ?")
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
        className="flex items-center  h-full justify-around gap-6 px-40  w-full snap-x snap-mandatory scroll-smooth  scrollbar-hide"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {components.map((comp, index) => {
          
          let Comp = getPaletteItem(comp.id);
          if (comp.inUse || !Comp){
            return}
          return (
            <ItemContainer key={index.toString()} component={comp} wrapped={Comp} />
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
