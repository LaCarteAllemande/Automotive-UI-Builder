"use client";
import Image from "next/image";
import { DndContext } from "@dnd-kit/core";
import { useState, useEffect } from "react";
import { orbitron } from "./fonts";
import Grid from "./components/GridComponents/Grid";
import Palette from "./components/Palette/Palette";
import { CellState } from "./components/models/CellState";
const rows = 3;
const cols = 7;
import { Cell } from "./components/models/Cell"



export default function Home() {
  const [grid, setGrid] = useState<Cell[][]>(
    Array.from({ length: rows }, (_, rowIndex) =>
      Array.from({ length: cols }, (_, colIndex) => ({
        id: `${rowIndex}-${colIndex}`,
        width: 1,
        height: 1,
        state: CellState.Enable

      }))
    )
  );

  const [activeItem, setActiveItem] = useState<{ id: string; width: number; height: number } | null>(null);
  const [highlightCells, setHighlightCells] = useState<{ row: number; col: number }[]>([]);
  const [invalidCells, setInvalidCells] = useState<{ row: number; col: number }[]>([]);
  const paletteItems = [
    { id: "comp1", label: "Basic Widget", width: 1, height: 1 },
    { id: "meteorological", label: "Weather", width: 1, height: 2 },
    { id: "comp3", label: "Navigation", width: 1, height: 2 },
    { id: "spotify", label: "Music Player", width: 2, height: 2 },
    { id: "comp4", label: "Clock", width: 1, height: 1 },
    { id: "comp5", label: "Speedometer", width: 2, height: 1 },
    { id: "comp6", label: "Fuel Gauge", width: 3, height: 3 },
    { id: "comp7", label: "Temperature", width: 1, height: 1 },
  ];

  const [isClusterMode, setClusterMode] = useState(false);

  // Detect screen size
  useEffect(() => {
    const checkScreenSize = () => {
      const { innerWidth, innerHeight } = window;
      setClusterMode(innerWidth === 1920 && innerHeight === 720);
    };
    checkScreenSize(); // initial check
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);



  const handleDrop = (component: { id: string; width: number; height: number }, row: number, col: number) => {
    setGrid(prevGrid => {
      const newGrid = prevGrid.map(r => [...r]);
      if (newGrid[row][col].state === CellState.Occupied){return newGrid}
      newGrid[row][col] = { id: component.id, width: component.width, height: component.height, state:CellState.Occupied }
      for (let r = row; r < row + component.height; r++) {
        for (let c = col; c < col + component.width; c++) {
          if (r != row || c != col && newGrid[r][c]){
            newGrid[r][c].state = CellState.Disable
          }
        }
      }
      console.log(newGrid)
      return newGrid;
    });
    
  };


  const handleHover = (event: any) => {
    const { active, over } = event;
    if (!over || !activeItem) {
      setHighlightCells([]);
      setInvalidCells([]);
      return;
    }
  
    const { row, col } = over.data.current;
  
    // Compute the cells the component would occupy
    const cells = getCellsForPlacement(
      row,
      col,
      activeItem.width,
      activeItem.height,
      rows,
      cols
    );
  
    if (cells.length === 0) {
      // Component doesn't fit in this position → mark single hovered cell as invalid
      setHighlightCells([]);
      setInvalidCells([{ row, col }]);
    } else {
      // Component fits → highlight valid cells
      setHighlightCells(cells);
      setInvalidCells([]);
    }
  };


  return (
    <div className="flex items-center justify-items-center h-screen">
      <DndContext onDragStart={(event) => {
        const item = paletteItems.find(i => i.id === event.active.id);
        if (item) setActiveItem(item);
      }}
        onDragMove={handleHover} // called when hovering cells
        onDragEnd={(event) => {
          const { active, over } = event;
          if (!over || !activeItem) return;
          const { row, col } = over.data.current;
          handleDrop(activeItem, row, col);
          setActiveItem(null);
          setHighlightCells([]);
          setInvalidCells([]);
        }}>
        <main className="h-full w-full  flex  flex-col ">
          <div className="h-full flex items-center justify-center min-w-[1920px] min-h-[720px] max-w-[1920px] max-h-[720px] ">
            <Grid rows={3} cols={7} grid={grid} highlightCells={highlightCells} invalidCells={invalidCells} />
          </div>
          {!isClusterMode ?           
          <div className="border-t border-white  flex items-center flex-grow">
            <Palette components={paletteItems} />
          </div> : ""}

        </main>
      </DndContext>
    </div>
  );

  function getCellsForPlacement(row: number, col: number, width: number, height: number, rows: number, cols: number) {
    const cells: {row:number;col:number}[] = [];
    for (let r = row; r < row + height; r++) {
      for (let c = col; c < col + width; c++) {
        if (r >= rows || c >= cols) return []; // component doesn't fit
        if (grid[r][c]?.state === CellState.Occupied) return []
        cells.push({ row: r, col: c });
      }
    }
    return cells;
  }

}
