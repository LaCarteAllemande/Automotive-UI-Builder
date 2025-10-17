"use client";

import {Cell} from "../models/Cell";
import { CellState } from "../models/CellState";
import GridCell from "./GridCell"
import { BigCell } from "./Spotify"
import {MeteorologicalComponent } from './Meteo'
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
  onRemoveComponent?: (row: number, col: number) => void;
  onRelocateComponent?: (fromRow: number, fromCol: number, toRow: number, toCol: number) => void;
}

const cellComponents: Record<string, React.FC<any>> = {
  "spotify": BigCell,
  "meteorological" :  MeteorologicalComponent
};

export default function Grid({ rows, cols, grid, highlightCells, invalidCells, onRemoveComponent, onRelocateComponent }: GridProps) {
  return (
    // TODO: check if vertical margin is needed (py-45) 
    <div
    className="grid gap-[30px] w-full h-full p-4 mx-[45px] py-[45px] transition-all duration-500 overflow-hidden"
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
      }}
    >
{grid.map((row, r) =>
  row.map((cell, c) => renderCell(cell, r, c))
)}
    </div>
  );
  function renderCell(cell: Cell, r: number, c: number) {
    if (!cell) return null;
  
    // handle disabled state
    if (cell.state === CellState.Disable) return null;
  
    // handle occupied state (return the specific component for the ID)
    if (cell.state === CellState.Occupied) {
      const SpecificComponent = cellComponents[cell.id];
      if (SpecificComponent) {
        return <SpecificComponent 
          key={`${r}-${c}`} 
          cell={cell} 
          span={
            cell.width && cell.height
              ? { width: cell.width, height: cell.height }
              : undefined
          }
          row={r}
          col={c}
          onRemove={onRemoveComponent ? () => onRemoveComponent(r, c) : () => {}}
          onRelocate={onRelocateComponent ? (toRow: number, toCol: number) => onRelocateComponent(r, c, toRow, toCol) : () => {}}
        />;
      }
      //return null; // if no match
    }
  
    // default render for empty/other cells
    return (
      <GridCell
        key={`${r}-${c}`}
        row={r}
        col={c}
        cell={cell.id ?? null}
        span={
          cell.width && cell.height
            ? { width: cell.width, height: cell.height }
            : undefined
        }
        isHighlighted={highlightCells.some(
          (hc) => hc.row === r && hc.col === c
        )}
        isInvalid={invalidCells.some((ic) => ic.row === r && ic.col === c)}
      />
    );
  }
}



