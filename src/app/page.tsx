"use client";
import Image from "next/image";
import { DndContext } from "@dnd-kit/core";
import { useState, useEffect } from "react";
import { orbitron } from "./fonts";
import Grid from "./components/Grid/Grid";
import Palette from "./components/Palette/Palette";
import { CellState } from "./components/models/CellState";
import { Cell } from "./components/models/Cell";

const rows = 3;
const cols = 7;

export default function Home() {
  const [grid, setGrid] = useState<Cell[][]>(
    Array.from({ length: rows }, (_, rowIndex) =>
      Array.from({ length: cols }, (_, colIndex) => ({
        id: `${rowIndex}-${colIndex}`,
        width: 1,
        height: 1,
        state: CellState.Enable,
      }))
    )
  );

  const [activeItem, setActiveItem] = useState<{ id: string; width: number; height: number } | null>(null);
  const [highlightCells, setHighlightCells] = useState<{ row: number; col: number }[]>([]);
  const [invalidCells, setInvalidCells] = useState<{ row: number; col: number }[]>([]);
  const [isClusterMode, setClusterMode] = useState(false);
  const [isPaletteVisible, setPaletteVisible] = useState(true);
  const [showCells, setShowCells] = useState(false);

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

  // Detect screen size
  useEffect(() => {
    const checkScreenSize = () => {
      const { innerWidth, innerHeight } = window;
      setClusterMode(innerWidth === 1920 && innerHeight === 720);
    };
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  const handleDrop = (component: { id: string; width: number; height: number }, row: number, col: number) => {
    setGrid((prevGrid) => {
      const newGrid = prevGrid.map((r) => [...r]);
      if (newGrid[row][col].state === CellState.Occupied) return newGrid;
      newGrid[row][col] = { id: component.id, width: component.width, height: component.height, state: CellState.Occupied };
      for (let r = row; r < row + component.height; r++) {
        for (let c = col; c < col + component.width; c++) {
          if ((r != row || c != col) && newGrid[r][c]) {
            newGrid[r][c].state = CellState.Disable;
          }
        }
      }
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
    const cells = getCellsForPlacement(row, col, activeItem.width, activeItem.height, rows, cols);
    if (cells.length === 0) {
      setHighlightCells([]);
      setInvalidCells([{ row, col }]);
    } else {
      setHighlightCells(cells);
      setInvalidCells([]);
    }
  };

  return (
    <div className="flex items-center justify-items-center h-screen overflow-hidden">
      <DndContext
        onDragStart={(event) => {
          console.log(grid)
          const item = paletteItems.find((i) => i.id === event.active.id);
          if (item) setActiveItem(item);
          setShowCells(true)
        }}
        onDragMove={handleHover}
        onDragEnd={(event) => {
          setShowCells(false)
          const { active, over } = event;
          if (!over || !activeItem) return;
          const { row, col } = over.data.current;
          handleDrop(activeItem, row, col);
          setActiveItem(null);
          setHighlightCells([]);
          setInvalidCells([]);
          
        }}
      >
        <main className="h-screen w-full flex flex-col  ">
          {/* GRID AREA */}
          <div
            className={`flex  items-center
  transition-[max-height] duration-500 ease-in-out  min-h-[720px] h-full
  min-w-[1920px]
  ${!isClusterMode && !isPaletteVisible ? "max-h-[1080px]" : "max-h-[720px] "}`}

          >
            <Grid
              rows={3}
              cols={7}
              grid={grid}
              highlightCells={highlightCells}
              invalidCells={invalidCells}
              showCells={showCells}
            />
          </div>
          {/* Palette with smooth slide animation */}
          {!isClusterMode && (
            <div
              className={`absolute top-[720px]  w-full bottom-0 border-t border-white flex flex-col flex-grow  transition-all duration-500 ease-in-out ${isPaletteVisible ? " translate-y-0  " : " translate-y-full "
                }`}
            >
              <div className="absolute bottom-full z-100 flex items-center justify-center w-full">
                {!isClusterMode && (
                  <button
                    onClick={() => setPaletteVisible((prev) => !prev)}
                    className="bottom-2 z-50 border border-gray-300 
               w-24 h-8 flex items-center justify-center rounded-md 
               shadow-md hover:bg-white/5 transition-all duration-300"
                  >
                    <svg
                      className={`w-6 h-6 transition-transform duration-300 ${isPaletteVisible ? "rotate-180" : "rotate-0"
                        }`}
                      fill="none"
                      stroke="white"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                )}
              </div>

              <Palette components={paletteItems} />
            </div>
          )}
        </main>
      </DndContext>
    </div>
  );

  function getCellsForPlacement(row: number, col: number, width: number, height: number, rows: number, cols: number) {
    const cells: { row: number; col: number }[] = [];
    for (let r = row; r < row + height; r++) {
      for (let c = col; c < col + width; c++) {
        if (r >= rows || c >= cols) return [];
        if (grid[r][c]?.state === CellState.Occupied) return [];
        cells.push({ row: r, col: c });
      }
    }
    return cells;
  }
}
