"use client";

import React, { useRef, useState, useEffect } from "react";
import { ItemContainer } from "./Items/ItemContainer";
import { ComponentData } from "../models/ComponentData";
import {getPaletteItem} from "../../utils/ItemRegistery"

interface PaletteProps {
  components: ComponentData[];
}

export default function Palette({ components }: PaletteProps) {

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
    </div>
  );
}
