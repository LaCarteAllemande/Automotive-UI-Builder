"use client";

import React from "react";
import { ComponentInterface } from "../models/ComponentInterface";

export const Navigation: React.FC<ComponentInterface> = ({ span }) => {
  return (
    <div 
      className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-lg p-4 h-full w-full flex flex-col justify-between text-white border border-blue-600 overflow-hidden"
      style={{
        gridColumnEnd: span ? `span ${span.width}` : undefined,
        gridRowEnd: span ? `span ${span.height}` : undefined,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-base font-bold">Navigation</span>
        </div>
        <div className="text-xs text-blue-200 font-medium">GPS</div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col justify-center space-y-3">
        {/* Current Location */}
        <div className="text-center">
          <div className="text-xl font-bold">Downtown</div>
          <div className="text-sm text-blue-200">San Francisco, CA</div>
        </div>

        {/* Route Info */}
        <div className="bg-blue-800/60 rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-blue-200 text-sm">Next Turn</span>
            <span className="font-bold text-lg">0.8 mi</span>
          </div>
          <div className="text-xs text-blue-300">→ Turn right on Market St</div>
        </div>

        {/* ETA & Distance */}
        <div className="flex justify-between items-center bg-blue-800/40 rounded-lg p-3">
          <div className="text-center flex-1">
            <div className="text-xs text-blue-200">ETA</div>
            <div className="font-bold text-base">12:45 PM</div>
          </div>
          <div className="w-px h-8 bg-blue-600"></div>
          <div className="text-center flex-1">
            <div className="text-xs text-blue-200">Distance</div>
            <div className="font-bold text-base">5.2 mi</div>
          </div>
        </div>
      </div>

      {/* Bottom Status */}
      <div className="flex items-center justify-between text-xs text-blue-200 pt-2 border-t border-blue-700">
        <span className="font-medium">✓ Route Active</span>
        <span>•</span>
        <span>Traffic: Light</span>
      </div>
    </div>
  );
};
