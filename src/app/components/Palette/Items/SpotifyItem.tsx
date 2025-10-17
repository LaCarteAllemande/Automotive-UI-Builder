import React from "react";
import { SiSpotify } from "react-icons/si";
import { ItemInterface } from "./ItemInterface";

export const SpotifyItem: React.FC<ItemInterface> = ({
  component
}) => (

<div className="w-35 h- flex flex-col items-center justify-center cursor-pointer aspect-square rounded-xl bg-[#121212] text-white px-3 py-2 shadow-md border border-white/10">
  <SiSpotify className="flex-1 w-full h-full object-contain m-8" />

</div>

);
