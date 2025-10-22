"use client";
import { DndContext, PointerSensor, useSensor, useSensors, DragStartEvent, DragMoveEvent, DragEndEvent } from "@dnd-kit/core";
import { useState, useEffect } from "react";
import Grid from "./components/Grid/Grid";
import Palette from "./components/Palette/Palette";
import { CellState } from "./components/models/CellState";
import { Cell } from "./components/models/Cell";
import ClientOnly from "./components/ClientOnly";

const NB_ROWS = 3;
const NB_COLS = 7;

export default function Home() {
  // Configure sensors with better control
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require 8px movement before drag starts
      },
    })
  );

  const [grid, setGrid] = useState<Cell[][]>(
    Array.from({ length: NB_ROWS }, (_, rowIndex) =>
      Array.from({ length: NB_COLS }, (_, colIndex) => ({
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
  const [isDragging, setIsDragging] = useState(false);
  const [dndKey, setDndKey] = useState(0);



  // Manual reset function for debugging
  const resetDragState = () => {
    console.log('Manually resetting drag state');
    setActiveItem(null);
    setHighlightCells([]);
    setInvalidCells([]);
    setShowCells(false);
    setIsDragging(false);
  };

  // Force reset all drag state
  const forceResetDragState = () => {
    console.log('Force resetting all drag state - remounting DndContext');
    setActiveItem(null);
    setHighlightCells([]);
    setInvalidCells([]);
    setShowCells(false);
    setIsDragging(false);
    
    // Force remount DndContext by changing its key
    setDndKey(prev => prev + 1);
  };

  // Expose reset functions to window for debugging
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).resetDragState = resetDragState;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).forceResetDragState = forceResetDragState;
    return () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (window as any).resetDragState;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (window as any).forceResetDragState;
    };
  }, []);

  // Monitor drag state and auto-reset if stuck
  // useEffect(() => {
  //   let timeoutId: NodeJS.Timeout;
    
  //   if (isDragging) {
  //     // If dragging for more than 5 seconds, force reset (reduced from 10)
  //     timeoutId = setTimeout(() => {
  //       console.warn('⚠️ Drag operation timed out after 5 seconds, force resetting');
  //       forceResetDragState();
  //     }, 5000);
  //   }
    
  //   return () => {
  //     if (timeoutId) clearTimeout(timeoutId);
  //   };
  // }, [isDragging]);

  // Monitor for stuck drag state on mouse interactions
  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      // If we detect a mousedown while system thinks it's still dragging,
      // it means the drag state is stuck - auto reset
      if (isDragging) {
        console.warn('⚠️ Detected mousedown while drag state is stuck, auto-resetting');
        forceResetDragState();
      }
    };

    const handleClick = (e: MouseEvent) => {
      // If clicking on something while drag state is stuck
      if (isDragging && !activeItem) {
        console.warn('⚠️ Detected click with stuck drag state, auto-resetting');
        forceResetDragState();
      }
    };

    // Add small delay to not interfere with actual drag start
    const addListeners = setTimeout(() => {
      document.addEventListener('mousedown', handleMouseDown, { capture: true });
      document.addEventListener('click', handleClick, { capture: true });
    }, 100);

    return () => {
      clearTimeout(addListeners);
      document.removeEventListener('mousedown', handleMouseDown, { capture: true });
      document.removeEventListener('click', handleClick, { capture: true });
    };
  }, [isDragging, activeItem]);

  // Add keyboard shortcut to force reset drag state
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl+Shift+R to force reset drag state
      if (event.ctrlKey && event.shiftKey && event.key === 'R') {
        event.preventDefault();
        console.log('Force reset triggered by keyboard shortcut');
        forceResetDragState();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const paletteItems = [
    { id: "comp1", label: "Basic Widget", width: 1, height: 1 },
    { id: "meteorological", label: "Weather", width: 1, height: 2 },
    { id: "comp3", label: "Navigation", width: 2, height: 2 },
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

  // Cleanup effect to reset drag state
  useEffect(() => {
    const handleBeforeUnload = () => {
      setActiveItem(null);
      setHighlightCells([]);
      setInvalidCells([]);
      setShowCells(false);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Reset state when tab becomes hidden
        setActiveItem(null);
        setHighlightCells([]);
        setInvalidCells([]);
        setShowCells(false);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const handleDrop = (component: { id: string; width: number; height: number }, row: number, col: number) => {
    if (getCellsForPlacement(row, col, component.width, component.height, 0, 0, [] ).length === 0) {return}
    setGrid((prevGrid) => {
      const newGrid = prevGrid.map((r) => [...r]);
      if (newGrid[row][col].state === CellState.Occupied) return newGrid;
      newGrid[row][col] = { id: component.id, width: component.width, height: component.height, state: CellState.Occupied };
      for (let r = row; r < row + component.height; r++) {
        for (let c = col; c < col + component.width; c++) {
          // before doing anything else we check if we are not exceed the grid
          if (r < NB_ROWS && c < NB_COLS){
            if ((r != row || c != col) && newGrid[r][c]) {
              newGrid[r][c].state = CellState.Disable;
            }
          }

        }
      }
      return newGrid;
    });
  };

  const handleHover = (event: DragMoveEvent) => {
    try {
      const { active, over } = event;
      if (!over) {
        setHighlightCells([]);
        setInvalidCells([]);
        return;
      }
      
      const { row, col } = over.data.current;
      
      // console.log(row, col, activeItem.)
      //if (isSpotAvailable(row, col, activeItem?.width, activeItem?.height))
      // Check if it's a new component from palette or existing component being relocated
      if (active.data.current?.type === "existing-component") {
        // Handle hovering for existing component relocation
        const fromRow = active.data.current.fromRow;
        const fromCol = active.data.current.fromCol;
        const component = grid[fromRow]?.[fromCol];
        
        if (component && component.state === CellState.Occupied) {
          // Create a temporary grid with the component removed to check placement
          const tempGrid = grid.map((gridRow, r) => 
            gridRow.map((cell, c) => {
              // Check if this cell is part of the component being moved
              if (r >= fromRow && r < fromRow + component.height &&
                  c >= fromCol && c < fromCol + component.width) {
                return {
                  id: `${r}-${c}`,
                  width: 1,
                  height: 1,
                  state: CellState.Enable,
                };
              }
              return { ...cell };
            })
          );
          
          const cells = getCellsForPlacement(row, col, component.width, component.height, NB_ROWS, NB_COLS, tempGrid);
          if (cells.length === 0) {
            setHighlightCells([]);
            setInvalidCells([{ row, col }]);
          } else {
            setHighlightCells(cells);
            setInvalidCells([]);
          }
        }
      } else if (activeItem) {
        // Handle hovering for new component from palette
        const cells = getCellsForPlacement(row, col, activeItem.width, activeItem.height, NB_ROWS, NB_COLS);
        if (cells.length === 0) {
          setHighlightCells([]);
          setInvalidCells([{ row, col }]);
        } else {
          setHighlightCells(cells);
          setInvalidCells([]);
        }
      } else {
        setHighlightCells([]);
        setInvalidCells([]);
      }
    } catch (error) {
      console.error('Error in handleHover:', error);
      setHighlightCells([]);
      setInvalidCells([]);
    }
  };

  const handleRemoveComponent = (row: number, col: number) => {
    console.log('Removing component at:', row, col);
    setGrid(prevGrid => {
      const newGrid = prevGrid.map((gridRow) => [...gridRow]);
      
      // Get the component at the specified position
      const component = newGrid[row][col];
      console.log('Component to remove:', component);
      if (!component || component.state !== CellState.Occupied) {
        console.log('No component found or not occupied');
        return newGrid;
      }
      
      // Reset all cells that were occupied or disabled by this component
      for (let r = row; r < row + component.height; r++) {
        for (let c = col; c < col + component.width; c++) {
          if (r < NB_ROWS && c < NB_COLS && newGrid[r][c]) {
            newGrid[r][c] = {
              id: `${r}-${c}`,
              width: 1,
              height: 1,
              state: CellState.Enable,
            };
          }
        }
      }
      
      console.log('Component removed successfully');
      return newGrid;
    });
  };

  const handleRelocateComponent = (fromRow: number, fromCol: number, toRow: number, toCol: number) => {
    console.log('Relocating component from:', fromRow, fromCol, 'to:', toRow, toCol);
    setGrid(prevGrid => {
      const newGrid = prevGrid.map((gridRow) => [...gridRow]);
      
      // Get the component to relocate
      const component = newGrid[fromRow][fromCol];
      if (!component || component.state !== CellState.Occupied) {
        console.log('No component found to relocate');
        return newGrid;
      }
      
      // FIRST: Remove the component from its current position
      // This must happen BEFORE checking if the new position is valid
      for (let r = fromRow; r < fromRow + component.height; r++) {
        for (let c = fromCol; c < fromCol + component.width; c++) {
          if (r < NB_ROWS && c < NB_COLS && newGrid[r][c]) {
            newGrid[r][c] = {
              id: `${r}-${c}`,
              width: 1,
              height: 1,
              state: CellState.Enable,
            };
          }
        }
      }
      
      // NOW check if the new position is valid (after removing the component)
      // Pass the modified newGrid so it checks against the cleared state
      const cells = getCellsForPlacement(toRow, toCol, component.width, component.height, NB_ROWS, NB_COLS, newGrid);
      if (cells.length === 0) {
        console.log('Invalid position for relocation, restoring original position');
        // Restore the component to its original position
        newGrid[fromRow][fromCol] = { 
          id: component.id, 
          width: component.width, 
          height: component.height, 
          state: CellState.Occupied 
        };
        // Re-disable the cells that were occupied
        for (let r = fromRow; r < fromRow + component.height; r++) {
          for (let c = fromCol; c < fromCol + component.width; c++) {
            if ((r !== fromRow || c !== fromCol) && r < NB_ROWS && c < NB_COLS && newGrid[r][c]) {
              newGrid[r][c].state = CellState.Disable;
            }
          }
        }
        return newGrid;
      }
      
      // Place it at the new position
      newGrid[toRow][toCol] = { 
        id: component.id, 
        width: component.width, 
        height: component.height, 
        state: CellState.Occupied 
      };
      
      // Disable cells that are now occupied by the relocated component
      for (let r = toRow; r < toRow + component.height; r++) {
        for (let c = toCol; c < toCol + component.width; c++) {
          if ((r !== toRow || c !== toCol) && r < NB_ROWS && c < NB_COLS && newGrid[r][c]) {
            newGrid[r][c].state = CellState.Disable;
          }
        }
      }
      
      console.log('Component relocated successfully');
      return newGrid;
    });
  };

  return (
    <div className="flex items-center justify-items-center h-screen overflow-hidden">
      {/* Debug panel removed per requirements */}
      
      <ClientOnly
        fallback={
          <main className="h-screen w-full flex flex-col">
            {/* GRID AREA */}
            <div
              className={`flex items-center
                transition-[max-height] duration-500 ease-in-out min-h-[720px] h-full
                min-w-[1920px]
                ${!isClusterMode && !isPaletteVisible ? "max-h-[1080px]" : "max-h-[720px]"}`}
            >
              <Grid
                rows={3}
                cols={7}
                grid={grid}
                highlightCells={highlightCells}
                invalidCells={invalidCells}
                showCells={showCells}
                onRemoveComponent={handleRemoveComponent}
              />
            </div>
            {/* Palette with smooth slide animation */}
            {!isClusterMode && (
              <div
                className={`absolute top-[720px] w-full bottom-0 border-t border-white flex flex-col flex-grow transition-all duration-500 ease-in-out ${
                  isPaletteVisible ? "translate-y-0" : "translate-y-full"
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
        }
      >
        <DndContext
          key={dndKey}
          sensors={sensors}
          onDragStart={(event) => {
            console.log('=== DRAG START ===');
            console.log('Active:', event.active.id);
            
            // Check if drag state is stuck from previous operation
            if (isDragging) {
              console.warn('⚠️ Drag started while already dragging - forcing reset first');
              forceResetDragState();
              // Small delay to let the reset complete
              setTimeout(() => {
                console.log('Retry drag after reset');
              }, 50);
              return;
            }
            
            // Reset previous state
            setActiveItem(null);
            setHighlightCells([]);
            setInvalidCells([]);
            
            // Set dragging state
            setIsDragging(true);
            
            // Check if it's a new component from palette
            const item = paletteItems.find((i) => i.id === event.active.id);
            if (item) {
              console.log('✓ Palette item detected:', item.label);
              setActiveItem(item);
              setShowCells(true);
            } else if (event.active.data.current?.type === "existing-component") {
              console.log('✓ Existing component detected');
              setShowCells(true);
            } else {
              console.warn('✗ Unknown drag source');
              setIsDragging(false);
            }
          }}
          onDragMove={handleHover}
          onDragEnd={(event) => {
            console.log('=== DRAG END ===');
            
            try {
              const { active, over } = event;
              
              if (!over) {
                console.log('✗ No drop target');
              } else {
                const { row, col } = over.data.current;
                
                // Check if it's a new component from palette or existing component being relocated
                if (active.data.current?.type === "existing-component") {
                  const { fromRow, fromCol } = active.data.current;
                  console.log('✓ Relocating component:', fromRow, fromCol, '→', row, col);
                  handleRelocateComponent(fromRow, fromCol, row, col);
                } else if (activeItem) {
                  console.log('✓ Dropping new component:', activeItem.label, 'at', row, col);
                  handleDrop(activeItem, row, col);
                } else {
                  console.warn('✗ No active item found');
                }
              }
            } catch (error) {
              console.error('✗ ERROR in drag end:', error);
              forceResetDragState();
            } finally {
              // Always reset state
              console.log('Resetting drag state');
              setIsDragging(false);
              setShowCells(false);
              setActiveItem(null);
              setHighlightCells([]);
              setInvalidCells([]);
            }
          }}
          onDragCancel={() => {
            console.log('=== DRAG CANCELLED ===');
            // Reset all state
            setIsDragging(false);
            setShowCells(false);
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
                onRemoveComponent={handleRemoveComponent}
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
      </ClientOnly>
    </div>
  );

  function isSpotAvailable(row: number, col: number, width: number, height: number) {
    for (let r = row; r < row + height; r++) {
      for (let c = col; c < col + width; c++) {
        if (r >= NB_ROWS || c >= NB_COLS) return false;
        if (grid[r][c]?.state === CellState.Occupied) return false;
      }
    }

  }
  function getCellsForPlacement(row: number, col: number, width: number, height: number, rows: number, cols: number, gridToCheck?: Cell[][]) {
    const cells: { row: number; col: number }[] = [];
    //const checkGrid = gridToCheck || grid;
    console.log(grid)
    for (let r = row; r < row + height; r++) {
      for (let c = col; c < col + width; c++) {
        
        if (r >= NB_ROWS || c >= NB_COLS) return [];
        if (grid[r][c]?.state === CellState.Occupied || grid[r][c]?.state === CellState.Disable) return [];
        cells.push({ row: r, col: c });
      }
    }
    return cells;
  }
}
