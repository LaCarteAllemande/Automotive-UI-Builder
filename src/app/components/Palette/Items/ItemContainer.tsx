"use client";

import React, { ReactNode } from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { ItemInterface } from "./ItemInterface";
import { ComponentData } from "../../models/ComponentData";


interface ItemContainerProps {
  wrapped: React.ComponentType<{ component: ComponentData }>;
  component: ComponentData
}

export const ItemContainer: React.FC<ItemContainerProps> = ({ wrapped, component }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: component.id });

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition: transform ? "none" : "transform 200ms ease",
    touchAction: "none",
  };
  const WrappedComponent = wrapped;
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={style}
      className="relative cursor-grab active:cursor-grabbing"
    >
      <div className="max-w-44 max-h-40">
      {<WrappedComponent component={component}  />}
      </div>
      
      <div className=" w-full flex justify-center items-center flex-col mt-2">
        <div className="text-white text-xs font-medium">{component.label}</div>
        <div className="text-gray-400 text-xs">{component.width}×{component.height}</div>
      </div>
    </div>

  );
};
