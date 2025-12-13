"use client";

import React from "react";
import { AlertTriangle, XCircle } from "lucide-react";
import { ComponentInterface } from "../models/ComponentInterface";

export interface Warning {
    id: string;
    label: string;
    severity: number;
  }


export const WarningComponent: React.FC<ComponentInterface> = ({ span }) => {
    const warnings=[
        { id: "tire", label: "Low tire pressure", severity: 2 },
        { id: "oil", label: "Engine oil low", severity: 3 },
      ]
  const isSmall = span?.width === 1 && span?.height === 1;
  
  const severityColor = (sev: Warning["severity"]) => {
    return {
      1: "text-yellow-700 dark:text-yellow-300 border-yellow-500/40 dark:border-yellow-300/30",
      2: "text-orange-700 dark:text-orange-300 border-orange-500/40 dark:border-orange-300/40",
      3: "text-red-700 dark:text-red-400 border-red-600/60 dark:border-red-500/60",
    }[sev];
  };

  return (
    <div
      className={`
        relative w-full h-full rounded-2xl
        flex flex-col overflow-hidden
        border border-red-400/30 dark:border-red-500/30
        shadow-[0_0_25px_rgba(255,0,0,0.1)] dark:shadow-[0_0_25px_rgba(255,0,0,0.1)]
        bg-gradient-to-b from-white via-red-50/20 to-white dark:from-black dark:via-[#1a0a0a] dark:to-black
        text-red-600 dark:text-red-400
        select-none
        ${isSmall ? "p-2" : "p-4"}
      `}
    >
      {/* Header - Principle: Keep information glanceable */}
      <div className={`flex w-full items-center justify-between shrink-0 ${isSmall ? "mb-1" : "mb-2"}`}>
        <div className="flex items-center space-x-1.5 min-w-0">
          <div className={`${isSmall ? "w-1.5 h-1.5" : "w-2 h-2"} rounded-full bg-red-500 dark:bg-red-400 shadow-[0_0_4px_rgba(255,0,0,0.5)] shrink-0`}></div>
          <span className={`font-bold tracking-wider text-red-700 dark:text-red-400 truncate ${isSmall ? "text-[10px]" : "text-sm"}`}>
            {isSmall ? "WARN" : "WARNINGS"}
          </span>
        </div>

        {warnings.length > 0 && (
          <span className={`${isSmall ? "px-2 py-0.5 text-xs" : "px-3 py-1.5 text-sm"} rounded-lg bg-red-500/40 dark:bg-red-500/30 font-bold text-white shadow-md shrink-0`}>
            {warnings.length}
          </span>
        )}
      </div>

      {/* No warnings - Principle: Convey tasks & states at a glance */}
      {warnings.length === 0 && (
        <div className={`flex flex-1 items-center justify-center text-green-600 dark:text-green-400 tracking-wide font-semibold ${isSmall ? "text-xs" : "text-base"}`}>
          {isSmall ? "✔ OK" : "✔ All systems OK"}
        </div>
      )}

      {/* Warnings List - Principle: Prioritize driving tasks, readable in 2 seconds */}
      {warnings.length > 0 && (
        <div
          className={`
            grid grid-cols-1 flex-1 min-h-0 overflow-y-auto
            ${isSmall ? "gap-1.5 mt-1" : "gap-3 mt-2"}
          `}
        >
          {warnings.map((warning) => (
            <div
              key={warning.id}
              className={`
                rounded-lg border-2 flex justify-between items-center
                bg-red-50/50 dark:bg-red-950/30 font-semibold
                ${isSmall ? "px-2 py-1.5 text-xs" : "px-4 py-3 text-base"}
                ${severityColor(warning.severity)}
                shrink-0
              `}
            >
              <span className="flex-1 truncate pr-1">{warning.label}</span>
              <XCircle size={isSmall ? 14 : 20} className="shrink-0" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
