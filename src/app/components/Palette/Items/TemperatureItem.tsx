"use client";

import { useEffect, useState } from "react";
import { ItemInterface } from "../../models/ItemInterface";

export const TemperatureItem: React.FC<ItemInterface> = ({ }) => {
    const [temp, setTemp] = useState(60); // initial temperature


    // Map temperature to fill %
    const fillPercent = 60;

    return (
        <div className="flex items-center justify-center w-full ">
        <div className="relative w-full  flex items-center justify-center">
      
          {/* Temperature tube */}
          <div className="relative w-2/5 min-h-30 rounded-full overflow-hidden border border-white/30 shadow-md shadow-white/10">
      
            {/* fill level */}
            <div
              className={
                "absolute bottom-0 left-0 w-full " +
                (temp < 0
                  ? "bg-indigo-900/10"
                  : temp < 25
                  ? "bg-blue-600/10"
                  : "bg-red-600/60")
              }
              style={{
                height: `${fillPercent}%`,
                transition: "height 1.2s ease-out, background 0.6s ease",
              }}
            />
          </div>
      
        </div>
      </div>
      

    );
};