"use client";

import {Cell} from "../models/Cell";
import { CellState } from "../models/CellState";
import GridCell from "./GridCell"
import { ComponentContainer } from "./ComponentContainer";

import {getItem} from "../../utils/ItemRegistery"

interface CellHighlight {
  row: number;
  col: number;
}

interface GridProps {
  rows: number;
  cols: number;
  grid: Cell[][];
  highlightCells: CellHighlight[];
  invalidCells: CellHighlight[];
  showCells: boolean;
  showGridOverlay?: boolean;
  onRemoveComponent?: (row: number, col: number) => void;
}


export default function Grid({ rows, cols, grid, highlightCells, invalidCells, showCells, showGridOverlay, onRemoveComponent }: GridProps) {
  return (
    <div className="relative w-full h-full">
      {/* Grid overlay at 10% opacity */}
      {showGridOverlay && (
        <div
          className="absolute inset-0 grid gap-[30px] p-4 px-[45px] py-[45px] pointer-events-none z-10"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: rows * cols }).map((_, i) => (
            <div
              key={i}
              className="border border-white/10 bg-white/5 rounded"
            />
          ))}
        </div>
      )}
      {/* Main grid */}
      <div
        className="grid gap-[30px] w-full h-full p-4 px-[45px] py-[45px] transition-all duration-500 overflow-hidden box-border max-w-full"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
        }}
      >
        {grid.map((row, r) =>
          row.map((cell, c) => renderCell(cell, r, c))
        )}
      </div>
    </div>
  );
  function renderCell(cell: Cell, r: number, c: number) {
    if (!cell) return null;
  
    // handle disabled state
    if (cell.state === CellState.Disable) return null;
  
    // handle occupied state (return the specific component for the ID)
    if (cell.state === CellState.Occupied) {
      const SpecificComponent = getItem(cell.id);
      
      if (SpecificComponent) {
        return <ComponentContainer component={SpecificComponent} key={`${r}-${c}`}
        cell={cell}
        span={{ width: cell.width, height: cell.height }}
        row={r}
        col={c}
        onRemove={onRemoveComponent ? () => onRemoveComponent(r, c) : undefined}
        id={cell.id}
         />
    
      }
      //return null; // if no match
    }
  
    // default render for empty/other cells
    return (
      <GridCell
        key={`${r}-${c}`}
        row={r}
        col={c}
        span={
          cell.width && cell.height
            ? { width: cell.width, height: cell.height }
            : undefined
        }
        isHighlighted={highlightCells.some(
          (hc) => hc.row === r && hc.col === c
        )}
        isInvalid={invalidCells.some((ic) => ic.row === r && ic.col === c)}
        displayCell={showCells}
      />
    );
  }
}



