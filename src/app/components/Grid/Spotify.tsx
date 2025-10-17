import React from "react";
import { ComponentInterface } from "./ComponentInterface";

export const Spotify: React.FC<ComponentInterface> = ({  }) => {

  return (
    <div
      className="h-full bg-[#121212] text-white rounded-2xl border border-white/10 p-4 flex flex-col justify-between shadow-lg relative"
    >

      {/* Album Art */}
      <div className="w-full aspect-square rounded-xl overflow-hidden mb-3">
        <img
          src="https://external-content.duckduckgo.com/iu/?u=https%3A%2F%2Fi.scdn.co%2Fimage%2Fab67616d0000b273ef017e899c0547766997d874&f=1&nofb=1&ipt=3cbdafeea3f49dfed6dad012adc11f166c019c056e6bb4e4f2d4574eedcfb54e"
          alt="Album Art"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Track Info */}
      <div className="flex flex-col">
        <span className="text-sm font-semibold truncate">
          Blinding Lights
        </span>
        <span className="text-xs text-gray-400 truncate">The Weeknd</span>
      </div>

      {/* Player Controls */}
      <div className="flex items-center justify-between mt-3">
        <button className="text-gray-400 hover:text-white transition">
          ⏮
        </button>
        <button className="bg-green-500 hover:bg-green-400 text-black rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold">
          ▶
        </button>
        <button className="text-gray-400 hover:text-white transition">
          ⏭
        </button>
      </div>
    </div>
  );
};
