"use client";

import React from "react";
import { ItemInterface } from "../../models/ItemInterface";

export const NavigationItem: React.FC<ItemInterface> = ({  }) => {
  return (
    <div className="w-full h-full bg-gradient-to-br from-blue-900 to-blue-800 rounded-lg p-3 flex flex-col justify-between text-white border border-blue-600">
      {/* Header */}
      <div className="flex items-center space-x-1 mb-2">
        <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
        <span className="text-xs font-medium">Navigation</span>
      </div>

      {/* Main Content - Simplified for palette */}
      <div className="flex-1 flex flex-col justify-center items-center">
        {/* Location icon */}
        <div className="text-2xl mb-1">📍</div>
        <div className="text-xs text-center text-blue-200">GPS Nav</div>
      </div>

      {/* Bottom */}
      <div className="text-xs text-blue-300 text-center">Route Active</div>
    </div>
  );
};

