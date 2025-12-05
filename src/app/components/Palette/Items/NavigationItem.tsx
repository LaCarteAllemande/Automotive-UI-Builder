"use client";

import React from "react";
import { FaMapMarkedAlt } from "react-icons/fa";

export const NavigationItem = () => {
  return (
    <div
      className="
        h-full w-full rounded-md p-8
        flex  items-center justify-center
        bg-black/20
        text-cyan-300 
      "
    >
      <FaMapMarkedAlt className="text-5xl" />

    </div>
  );
};
