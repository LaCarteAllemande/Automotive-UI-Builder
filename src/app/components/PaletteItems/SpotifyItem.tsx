import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { SiSpotify } from "react-icons/si";
import { CSS } from "@dnd-kit/utilities";

export const SpotifyItem: React.FC = ({id} : {id:string}) => {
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
    className="flex items-center cursor-pointer  aspect-square  rounded-xl gap-2 bg-[#121212] text-white px-3 py-2 rounded-xl shadow-md border border-white/10">
      <div className="text-[#1DB954] text-xl">
        <SiSpotify />
      </div>
      <span className="text-sm font-semibold tracking-wide">Spotify</span>
    </div>
  );
};
