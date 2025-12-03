import React, { useEffect, useState } from "react";
import { ComponentInterface } from "../models/ComponentInterface";

type CurrentlyPlaying = {
  is_playing?: boolean;
  item?: {
    name?: string;
    artists?: { name: string }[];
    album?: { images?: { url: string }[] };
  };
};

export const Spotify: React.FC<ComponentInterface> = ({  }) => {
  const [data, setData] = useState<CurrentlyPlaying | null>(null);
  const [loading, setLoading] = useState(true);

  // useEffect(() => {
  //   let mounted = true;
  //   const fetchNow = async () => {
  //     try {
  //       const res = await fetch("/api/spotify/currently-playing", { cache: "no-store" });
  //       if (!res.ok) throw new Error("Failed to fetch");
  //       const json = await res.json();
  //       if (mounted) setData(json);
  //     } catch (e) {
  //       // ignore for now
  //     } finally {
  //       if (mounted) setLoading(false);
  //     }
  //   };
  //   fetchNow();
  //   const id = setInterval(fetchNow, 10_000);
  //   return () => { mounted = false; clearInterval(id); };
  // }, []);

  return (
    <div
      className="h-full bg-[#121212] text-white rounded-2xl border border-white/10 p-4 flex flex-col justify-between shadow-lg relative"
    >

      {/* Album Art */}
      <div className="w-full aspect-square rounded-xl overflow-hidden mb-3">
        {data?.item?.album?.images?.[0]?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={data.item.album.images[0].url}
            alt="Album Art"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-neutral-800" />
        )}
      </div>

      {/* Track Info */}
      <div className="flex flex-col">
        <span className="text-sm font-semibold truncate">
          {loading ? "Loading..." : data?.item?.name ?? "Not Playing"}
        </span>
        <span className="text-xs text-gray-400 truncate">
          {data?.item?.artists?.map(a => a.name).join(", ") ?? ""}
        </span>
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
