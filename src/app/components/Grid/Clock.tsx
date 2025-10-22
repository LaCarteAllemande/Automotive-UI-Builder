"use client";

import React, { useState, useEffect } from "react";
import { ComponentInterface } from "./ComponentInterface";

export const Clock: React.FC<ComponentInterface> = ({ span }) => {
  const [time, setTime] = useState(new Date());
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTime(now);
      setDate(now);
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
    <div 
      className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-lg p-3 h-full w-full flex flex-col justify-center items-center text-white border border-gray-600 overflow-hidden"
      style={{
        gridColumnEnd: span ? `span ${span.width}` : undefined,
        gridRowEnd: span ? `span ${span.height}` : undefined,
      }}
    >
      {/* Clock Icon */}
      <div className="text-3xl mb-2">🕐</div>

      {/* Main Time Display */}
      <div className="text-center">
        <div className="text-2xl font-mono font-bold text-white mb-1">
          {formatTime(time)}
        </div>
      </div>

      {/* Date Display */}
      <div className="text-center mt-2">
        <div className="text-xs text-gray-400">
          {date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          })}
        </div>
      </div>
    </div>
  );
};
