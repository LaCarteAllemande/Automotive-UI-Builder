"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { ComponentData } from "../../models/ComponentData";
import { ItemInterface } from "../../models/ItemInterface";


interface ItemContainerProps {
  wrapped: React.ComponentType<ItemInterface>;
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
      <div className="max-w-44 max-h-40 ">
      <WrappedComponent key={component.id + "-item"} itemData={component} />
      </div>
      
      <div className=" w-full flex justify-center items-center flex-col mt-2">
        <div className="text-white text-xs font-medium">{component.label}</div>
      </div>
    </div>

  );
};
