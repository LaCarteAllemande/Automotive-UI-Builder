"use client";

import React, { useRef, useState, useEffect } from "react";
import { ItemContainer } from "./Items/ItemContainer";
import { ComponentData } from "../models/ComponentData";
import {getPaletteItem} from "../../utils/ItemRegistery"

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
    <div className="relative py-3 w-full h-full flex justify-center items-center bg-gray-900/50 backdrop-blur-sm border-t border-gray-300/60">
      <div
        // px-20 ?
        className="flex items-center  h-full justify-center gap-12 px-10  w-full "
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
