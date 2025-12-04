"use client";

import React from "react";
import { AlertTriangle, XCircle } from "lucide-react";
import { ComponentInterface } from "../models/ComponentInterface";

export interface Warning {
    id: string;
    label: string;
    severity: "low" | "medium" | "high";
  }


export const WarningComponent: React.FC<ComponentInterface> = ({ span }) => {
    const warnings=[
        { id: "tire", label: "Low tire pressure", severity: "medium" },
        { id: "oil", label: "Engine oil low", severity: "high" },
      ]
  const severityColor = (sev: Warning["severity"]) => {
    return {
      low: "text-yellow-300 border-yellow-300/30 shadow-yellow-400/20",
      medium: "text-orange-300 border-orange-300/40 shadow-orange-400/30",
      high: "text-red-400 border-red-500/60 shadow-red-500/50",
    }[sev];
  };

  return (
    <div
      className={`
        relative w-full h-full rounded-xl p-4
        flex flex-col overflow-hidden backdrop-blur-md
        border border-red-400/10
        shadow-[0_0_15px_rgba(255,0,0,0.05)]
        text-red-400
        select-none
      `}
    >
      {/* Header */}
      <div className="flex w-full items-center justify-between">
        <div className="flex gap-2 items-center text-red-500 ">
          <AlertTriangle size={22} className="animate-pulse" />
          <span className="font-semibold tracking-wider">SYSTEM WARNINGS</span>
        </div>

        {warnings.length > 0 && (
          <span className="px-3 py-1 rounded-md bg-red-500/30 text-xs text-white shadow-sm">
            {warnings.length}
          </span>
        )}
      </div>

      {/* No warnings */}
      {warnings.length === 0 && (
        <div className="flex flex-1 items-center justify-center text-green-300/80 tracking-wide text-sm">
          ✔ All systems OK
        </div>
      )}

      {/* Warnings List */}
      {warnings.length > 0 && (
        <div
          className={`
            grid gap-3 mt-4
            grid-cols-1 text-xs}
          `}
        >
          {warnings.map((warning) => (
            <div
              key={warning.id}
              className={`
                px-3 py-2 rounded-md border flex justify-between items-center
                bg-black/30 backdrop-blur-md text-sm
                animate-glow
                ${severityColor(warning.severity)}
              `}
            >
              <span>{warning.label}</span>
              <XCircle size={16} opacity={0.8} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
