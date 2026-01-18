"use client";

import { ItemContainer } from "./Items/ItemContainer";
import { ComponentData } from "../models/ComponentData";
import {getPaletteItem} from "../../utils/ItemRegistery"
import React from "react";

interface PaletteProps {
  components: ComponentData[];
  children?: React.ReactNode;
}

export default function Palette({ components, children }: PaletteProps) {

  return (
    <div className="w-full h-full flex bg-gray-900/50 backdrop-blur-sm border-t border-gray-300/60">
      {/* Components container */}
      <div
        className="flex-1 flex items-center h-full gap-12 px-10 py-3 overflow-x-auto"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {components.map((comp, index) => {
          const Comp = getPaletteItem(comp.id);
          if (comp.inUse || !Comp){
            return}
          return (
            <ItemContainer key={index.toString()} component={comp} wrapped={Comp} />
          );
        })}
      </div>
      {/* Buttons container */}
      {children && (
        <div className="w-16 flex flex-col gap-1 p-2 items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
}
