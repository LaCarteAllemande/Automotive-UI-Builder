"use client";

import React from "react";

interface ActionButtonProps {
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}

export const ActionButton: React.FC<ActionButtonProps> = ({ onClick, title, children }) => {
  return (
    <button
      onClick={onClick}
      className="w-10 h-10 flex items-center justify-center rounded-lg border border-cyan-200/10 shadow-[0_0_20px_rgba(0,255,255,0.05)] cursor-pointer text-cyan-300"
      title={title}
    >
      {children}
    </button>
  );
};
