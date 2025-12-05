import React from "react";
import { SiSpotify } from "react-icons/si";
import { ItemInterface } from "../../models/ItemInterface";

export const SpotifyItem: React.FC<ItemInterface> = ({
}) => (

<div className=" w-full h-full flex flex-col items-center justify-center cursor-pointer aspect-square rounded-xl bg-black/20 text-white px-3 py-2 shadow-md ">
  <SiSpotify className="text-5xl  object-contain m-4" />

</div>

);
