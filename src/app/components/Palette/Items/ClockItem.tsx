"use client";

import React, { useState, useEffect } from "react";
import { ItemInterface } from "./ItemInterface";

export const ClockItem: React.FC<ItemInterface> = ({ component }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="w-full h-full bg-gradient-to-br from-gray-900 to-gray-800 rounded-lg p-3 flex flex-col justify-center items-center text-white border border-gray-600">
      {/* Clock icon */}
      <div className="text-2xl mb-1">🕐</div>
      
      {/* Time Display */}
      <div className="text-sm font-mono font-bold text-white">
        {formatTime(time)}
      </div>
      
      {/* Label */}
      <div className="text-xs text-gray-400 mt-1">Clock</div>
    </div>
  );
};

