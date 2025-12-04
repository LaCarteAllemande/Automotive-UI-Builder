"use client";

import React from "react";
import { toast } from "react-hot-toast"; // optional for notifications
import { Cell } from "./models/Cell";
import { supabase } from "../utils/supabaseClient";
import { v4 as uuidv4 } from "uuid";

interface SaveButtonProps {
  grid: Cell[][]; // replace with your Grid object type
}

export const SaveButton: React.FC<SaveButtonProps> = ({ grid }) => {
  const handleSave = async () => {
    try {
        console.log(grid)
      await saveGrid(grid, uuidv4());
      toast.success("Layout saved successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save layout!");
    }
  };

  return (
    <div
    className={`
      rounded-md  absolute top-5 right-5 hover:scale-105 transition-scale duration-200 cursor-pointer
       items-center justify-center 
      border border-cyan-200/10 shadow-[0_0_25px_rgba(0,255,255,0.03)] 
      p-4
    `}
  >
    {/* Time */}
    <button
      onClick={handleSave}
      className={`
        font-[Digital-7]
        cursor-pointer
        font-semibold
        text-lg
        text-cyan-300
        text-center
        tracking-[0.15em]
      `}
    >
      Save layout
    </button>

  </div>
  );
};


  
export const saveGrid = async (grid: Cell[][], gridId: number) => {
    if (!gridId) throw new Error("gridId is required to save grid");
    
    // Flatten 2D array into rows with pos_x / pos_y
    const cellsToInsert = grid.flatMap((row, y) =>
      row.map((cell, x) => {
        if (!cell) return null; // skip null cells
        return {
          grid_id: gridId,
          pos_x: x,
          pos_y: y,
          component_id: cell.id,
          width: cell.width,
          height: cell.height,
          state: "enable",
        };
      }).filter(Boolean)
    );
  
    if (cellsToInsert.length === 0) {
      console.warn("Grid contains only null cells. Nothing to insert.");
      return [];
    }   

    const gridData = {
        id: gridId,
        owner_id : uuidv4()
    }
    
    const { d, error } = await supabase.from("grids").upsert(gridData);

    if (error) {
        console.error("Error saving grid:", error.message);
        throw error;
      } 
    // Insert all cells in one batch
    const { data, error2 } = await supabase.from("cells").upsert(cellsToInsert, {
      onConflict: ["grid_id", "pos_x", "pos_y"], // update existing cells at same position
    });
  
    if (error2) {
      console.error("Error saving grid:", error.message);
      throw error;
    }
  
    return data;
  };
