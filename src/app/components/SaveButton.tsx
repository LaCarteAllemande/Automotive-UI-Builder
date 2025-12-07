"use client";

import React from "react";
import { toast } from "react-hot-toast";
import { Cell } from "./models/Cell";
import { v4 as uuidv4 } from "uuid";
import { FiSave } from "react-icons/fi";
import { CellState } from "./models/CellState";
import { Info } from "lucide-react";
import { saveLayout } from "../utils/DatabaseManager";

export const SaveButton: React.FC<{ grid: Cell[][] }> = ({ grid }) => {
  
  const isDefaultGrid = () => {
    // Grid considered default if every cell is either null or state === "enabled"
    return grid.flat().every(cell => cell === null || cell.state === CellState.Enable);
  };

  const handleSave = async () => {
    try {
      if (isDefaultGrid()) {
        toast("Nothing to save. Grid unchanged.", {
          icon: <Info className="text-cyan-300 w-4 h-4" />,
        });
        return;
      }

      await saveLayout(grid, uuidv4());
      console.log("here");
      
      toast.success("Layout saved successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save layout!");
    }
  };

  return (
    <button
      onClick={handleSave}
      className="
        flex items-center justify-center
        w-12 h-12
        rounded-lg
        border border-cyan-200/10
        shadow-[0_0_20px_rgba(0,255,255,0.05)]
        cursor-pointer
      "
      title="Save layout"
    >
      <FiSave className="w-7 h-7 stroke-cyan-300" />
    </button>
  );
};
