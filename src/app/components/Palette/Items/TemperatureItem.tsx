"use client";

import { useEffect, useState } from "react";
import { ItemInterface } from "../../models/ItemInterface";

export const TemperatureItem: React.FC<ItemInterface> = ({ }) => {
    return (
        <div className="flex items-center justify-center min-w-15 min-h-full">
        <div className="relative w-full  flex items-center justify-center">
      
          {/* Temperature tube */}
          <div className="relative w-2/5 min-h-26 rounded-full overflow-hidden border border-white/30 shadow-md shadow-white/10">
      
            {/* fill level */}
            <div
              className={
                "absolute bottom-0 left-0 w-full h-16 bg-indigo-600/20"
              }
            />
          </div>
      
        </div>
      </div>
      

    );
};