"use client";
import { DndContext, DragEndEvent, PointerSensor, useSensor, useSensors, DragMoveEvent, MouseSensor, TouchSensor } from "@dnd-kit/core";
import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Grid from "./components/Grid/Grid";
import Palette from "./components/Palette/Palette";
import { CellState } from "./components/models/CellState";
import { Cell } from "./components/models/Cell";
import { ComponentData } from "./components/models/ComponentData";
import { SaveButton } from "./components/SaveButton";
import { ImportButton } from "./components/ImportButton";
import { ActionButton } from "./components/ActionButton";
import { LayoutModal } from "./components/LayoutModal";
import { DroppableData } from "./components/Grid/GridCell";
import { DraggableData } from "./components/Grid/ComponentContainer";
import { DragStartEvent } from "../../node_modules/@dnd-kit/core/dist/index";
import { LayoutActionsProvider } from "./contexts/LayoutActionsContext";
import { ChatPanel } from "./components/Chat/ChatPanel";

const NB_ROWS = 3;
const NB_COLS = 7;

export default function Home() {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [bottomHeight, setBottomHeight] = useState(0);
  const [activeItem, setActiveItem] = useState<ComponentData | null>(null);
  const [highlightCells, setHighlightCells] = useState<{ row: number; col: number }[]>([]);
  const [invalidCells, setInvalidCells] = useState<{ row: number; col: number }[]>([]);
  const [isClusterMode, setClusterMode] = useState(false);
  const [isPaletteVisible, setPaletteVisible] = useState(true);
  const [showCells, setShowCells] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dndKey, setDndKey] = useState(0);
  const [paletteItems, setPaletteItems] = useState<ComponentData[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showGridOverlay, setShowGridOverlay] = useState(false);
  const [shiftHeld, setShiftHeld] = useState(false);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const paletteHeight = isPaletteVisible ? bottomHeight : 0;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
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

  // Detect bottom height
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (bottomRef.current) {
        const height = bottomRef.current.getBoundingClientRect().height;
        setBottomHeight(height);
        console.log("Bottom div height after timeout:", height);
      }
    }, 150);

    return () => clearTimeout(timeout);
  }, []);

  /* updates the grid AND the palette so components can be used only once in the layout */
  function updateLayout(grid : Cell[][]) {
    setGrid(grid)
    setPaletteItems(prev =>
      prev.map(item => ({
        ...item,
        inUse: grid.some(row => row.some(cell => cell?.id === item.id))
      }))
    );
  }
  useEffect(() => {

  }, [grid]);

  const resetDragState = () => {
    setActiveItem(null);
    setHighlightCells([]);
    setInvalidCells([]);
    setShowCells(false);
    setIsDragging(false);
  };

  // Force reset all drag state
  const forceResetDragState = () => {
    setActiveItem(null);
    setHighlightCells([]);
    setInvalidCells([]);
    setShowCells(false);
    setIsDragging(false);

    // Force remount DndContext by changing its key
    setDndKey(prev => prev + 1);
  };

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

  // Monitor for stuck drag state on mouse interactions
  useEffect(() => {
    const handleMouseDown = () => {
      // If we detect a mousedown while system thinks it's still dragging,
      // it means the drag state is stuck - auto reset
      if (isDragging) {
        forceResetDragState();
      }
    };

    const handleClick = () => {
      // If clicking on something while drag state is stuck
      if (isDragging && !activeItem) {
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
        forceResetDragState();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Track Shift key for smallest-size placement mode
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Shift') {
        setShiftHeld(true);
      }
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'Shift') {
        setShiftHeld(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Track mouse position for position-based sizing
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      setMousePos({ x: event.clientX, y: event.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);



  // Detect screen size
  useEffect(() => {
    const checkScreenSize = () => {
      const { innerWidth, innerHeight } = window;
      setClusterMode(innerHeight <= 720);
    };
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  useEffect(() => {
    fetch("/items.json")
      .then((res) => res.json())
      .then((data) => {
        const items = data.map((item: ComponentData) => ({
          ...item,
          width: item.maxW || 1,   // default to maxW
          height: item.maxH || 1,  // default to maxH
          inUse: false,
        }));
        setPaletteItems(items);
      });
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

  // DROP
  const handleDrop = (component: ComponentData, row: number, col: number) => {
    // Ensure we have valid dimensions (fallback to 1x1 if undefined)
    const dropWidth = component.width || 1;
    const dropHeight = component.height || 1;
    console.log("DROP", component.id, dropWidth, dropHeight, activeItem)
    setGrid((prevGrid) => {
      const newGrid = prevGrid.map((r) => [...r]);
      if (newGrid[row]![col]!.state === CellState.Occupied) return newGrid;
      newGrid[row][col] = { id: component.id, width: dropWidth, height: dropHeight, state: CellState.Occupied };
      console.log(row, col, "disabled ")
      for (let r = row; r < row + dropHeight; r++) {
        for (let c = col; c < col + dropWidth; c++) {
          // before doing anything else we check if we are not exceed the grid
          if (r < NB_ROWS && c < NB_COLS) {
            if ((r != row || c != col) && newGrid[r][c]) {
              newGrid[r]![c]!.state = CellState.Disable;
            }
          }

        }
      }
      component.inUse = true
      return newGrid;
    });

  };

  // Determine desired size based on mouse position relative to cell boundaries
  // Drop on center → 1x1, near right edge → 2x1, near bottom edge → 1x2, near corner → 2x2
  const getDesiredSizeFromPosition = (row: number, col: number, maxW: number, maxH: number): { width: number; height: number } => {
    const cellElement = document.getElementById(`cell-${row}-${col}`);
    if (!cellElement) {
      return { width: 1, height: 1 };
    }

    const rect = cellElement.getBoundingClientRect();
    const relX = (mousePos.x - rect.left) / rect.width; // 0-1 position within cell
    const relY = (mousePos.y - rect.top) / rect.height; // 0-1 position within cell

    // Edge threshold - if within this % of the edge, expand in that direction
    const edgeThreshold = 0.35;

    const nearRight = relX > (1 - edgeThreshold) && col + 1 < NB_COLS;
    const nearBottom = relY > (1 - edgeThreshold) && row + 1 < NB_ROWS;

    let desiredWidth = 1;
    let desiredHeight = 1;

    if (nearRight && maxW >= 2) desiredWidth = 2;
    if (nearBottom && maxH >= 2) desiredHeight = 2;

    return { width: desiredWidth, height: desiredHeight };
  };

  // HOVER
  const handleHover = (event: DragMoveEvent) => {
    try {
      const { active, over } = event;
      if (!over) {
        setHighlightCells([]);
        setInvalidCells([]);
        return;
      }
      const data = over.data.current as DroppableData;

      const { row, col } = data;
      // Check if it's a new component from palette or existing component being relocated
      if (!activeItem) {
        // Handle hovering for existing component relocation
        const data = active.data.current as DraggableData;
        if (!data) {return}
        const fromRow = data.fromRow!;
        const fromCol = data.fromCol!;
        const cell = data.cell!;

        if (cell.state === CellState.Occupied) {
          // Create a temporary grid with the component removed to check placement
          const tempGrid = grid.map((gridRow, r) =>
            gridRow.map((cell, c) => {
              // Check if this cell is part of the component being moved
              if (r >= fromRow && r < fromRow + cell!.height &&
                c >= fromCol && c < fromCol + cell!.width) {
                return {
                  id: `${r}-${c}`,
                  width: 1,
                  height: 1,
                  state: CellState.Enable,
                };
              }
              return cell;
            })
          );

          const paletteItem = paletteItems.find((i) => i.id === cell.id)
          if (!paletteItem) {return}
          
          // Get desired size based on mouse position within/between cells
          const desiredSize = getDesiredSizeFromPosition(row, col, paletteItem.maxW, paletteItem.maxH);
          const placement = getCellsForPlacementWithSize(row, col, desiredSize.width, desiredSize.height, paletteItem.maxW, paletteItem.maxH, tempGrid);
          
          if (!placement) {
            setHighlightCells([]);
            setInvalidCells([{ row, col }]);
          } else {
            setShowCells(true)
            setHighlightCells(placement.cells);
            setInvalidCells([]);
          }
        }
      } else if (activeItem) {
        // Handle hovering for new component from palette
        // Get desired size based on mouse position (center=1x1, edge=expand)
        const desiredSize = getDesiredSizeFromPosition(row, col, activeItem.maxW, activeItem.maxH);
        const placement = getCellsForPlacementWithSize(row, col, desiredSize.width, desiredSize.height, activeItem.maxW, activeItem.maxH);
        
        if (!placement) {
          setHighlightCells([]);
          setInvalidCells([{ row, col }]);
        } else {
          setHighlightCells(placement.cells);
          setInvalidCells([]);

          const updatedActiveItem = activeItem
          updatedActiveItem.width = placement.width
          updatedActiveItem.height = placement.height
          setActiveItem(updatedActiveItem)
        }
      } else {
        setHighlightCells([]);
        setInvalidCells([]);
      }
    } catch {
      setHighlightCells([]);
      setInvalidCells([]);
    }
  };


  //REMOVE 
  const handleRemoveComponent = (row: number, col: number) => {
    setGrid(prevGrid => {
      const newGrid = prevGrid.map((gridRow) => [...gridRow]);

      // Get the component at the specified position
      const cell = newGrid[row][col];
      console.log('Component to remove:', cell);
      if (!cell || cell.state !== CellState.Occupied) {
        console.log('No component found or not occupied');
        return newGrid;
      }

      // Reset all cells that were occupied or disabled by this component
      for (let r = row; r < row + cell.height; r++) {
        for (let c = col; c < col + cell.width; c++) {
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

      const item = paletteItems.find((i) => i.id === cell.id)
      if (!item) {return newGrid}
      item.inUse = false
      return newGrid;
    });
  };

  const handleRelocateComponent = (fromRow: number, fromCol: number, toRow: number, toCol: number, cell: Cell) => {
    if (!cell){return}
    console.log('Relocating component from:', fromRow, fromCol, 'to:', toRow, toCol);
    setGrid(prevGrid => {
      const newGrid = prevGrid.map((gridRow) => [...gridRow]);
      // Remove the component from its current position
      // This must happen BEFORE checking if the new position is valid
      for (let r = fromRow; r < fromRow + cell.height; r++) {
        for (let c = fromCol; c < fromCol + cell.width; c++) {
          if (r < NB_ROWS && c < NB_COLS) {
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
      const paletteItem = paletteItems.find((i) => i.id === cell.id)
      if (!paletteItem) { return prevGrid}
      
      // Get desired size based on mouse position
      const desiredSize = getDesiredSizeFromPosition(toRow, toCol, paletteItem.maxW, paletteItem.maxH);
      const placement = getCellsForPlacementWithSize(toRow, toCol, desiredSize.width, desiredSize.height, paletteItem.maxW, paletteItem.maxH, newGrid);
      console.log("placement Item 2", placement)
      if (!placement) {
        return prevGrid
      }
      cell.width = placement.width
      cell.height = placement.height
      newGrid[toRow][toCol] = cell
      console.log(cell)
      // Disable cells that are occupied by the relocated component
      for (let r = toRow; r < toRow + cell.height; r++) {
        for (let c = toCol; c < toCol + cell.width; c++) {
          if ((r !== toRow || c !== toCol) && r < NB_ROWS && c < NB_COLS && newGrid[r][c]) {
            newGrid[r]![c]!.state = CellState.Disable;
          }
        }
      }
      console.log('Component relocated successfully');
      return newGrid;
    });
  };

  return (
    <LayoutActionsProvider
      grid={grid}
      setGrid={setGrid}
      paletteItems={paletteItems}
      setPaletteItems={setPaletteItems}
    >
      <DndContext
        key={dndKey}
        sensors={sensors}
        onDragStart={(event: DragStartEvent) => {
          setIsDragging(true);
          setHighlightCells([]);
          setInvalidCells([]);
          setShowCells(true);

          const foundItem = paletteItems.find(i => i.id === event.active.id);
          if (foundItem) {
            setActiveItem(foundItem);
          }
        }}
        onDragMove={handleHover}
        onDragEnd={(event: DragEndEvent) => {
          try {
            const { active, over } = event;
            if (over) {
              const data = over.data.current as DroppableData;

              const { row, col } = data;
              if (!activeItem) {
                const data = active.data.current as DraggableData;
                if (!data) {return}
                const fromRow = data.fromRow!;
                const fromCol = data.fromCol!;
                const cell = data.cell!;
                handleRelocateComponent(fromRow, fromCol, row, col, cell);
              } else {
                handleDrop(activeItem, row, col);
              }
            }
          } finally {
            resetDragState();
          }
        }}
        onDragCancel={resetDragState}
      >
        <main className="h-screen w-full flex flex-col overflow-hidden bg-[#0a0a0a]">
      
              { showModal && (
                <LayoutModal setShowModal={setShowModal} setGrid={updateLayout} />
              )}
        {/* GRID */}
        <div
          className={`flex items-center w-full min-h-[720px] max-h-[1080px] transition-[height] duration-500 ease-in-out
          `}
          style={{ height: `calc(100% - ${paletteHeight}px)` }}
        >
          <Grid
            rows={NB_ROWS}
            cols={NB_COLS}
            grid={grid}
            highlightCells={highlightCells}
            invalidCells={invalidCells}
            showCells={showCells}
            showGridOverlay={showGridOverlay}
            onRemoveComponent={handleRemoveComponent}
          />
        </div>



        {/* PALETTE AREA */}
        {!isClusterMode && (
          <div ref={bottomRef}
            className={`
              w-full transition-all duration-500 ease-in-out absolute bottom-0 
              ${isPaletteVisible ? "translate-y-0" : "translate-y-full"}
            `}
          >
            <div className="absolute bottom-full flex justify-center w-full">
              <button
                onClick={() => setPaletteVisible(prev => !prev)}
                className="bottom-2 border border-gray-300/60 w-24 h-8 rounded-md transition-all duration-300  flex items-center justify-center"
              >
                <svg
                  className={`w-6 h-6 transition-transform duration-300 ${isPaletteVisible ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>

            <Palette components={paletteItems}>
              <ActionButton onClick={() => setShowGridOverlay(prev => !prev)} title="Toggle grid overlay">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 9h16M4 15h16M9 4v16M15 4v16" />
                </svg>
              </ActionButton>
              <SaveButton grid={grid} />
              <ImportButton setShowModal={setShowModal}/>
            </Palette>
          </div>
        )}
        </main>
      </DndContext>
      <ChatPanel />
    </LayoutActionsProvider>
  );



  function getCellsForPlacement(
    row: number,
    col: number,
    reqWidth: number,
    reqHeight: number,
    gridToCheck?: Cell[][],
    preferSmallest: boolean = false
  ) {
    const checkGrid = gridToCheck || grid;

    // Try all dimension combinations
    // When preferSmallest is true (Shift held), try smallest first for precise control
    let possibleSizes: { w: number; h: number }[] = [];

    if (preferSmallest) {
      // Smallest first: 1x1, then 1x2/2x1, then 2x2
      for (let h = 1; h <= reqHeight; h++) {
        for (let w = 1; w <= reqWidth; w++) {
          possibleSizes.push({ w, h });
        }
      }
    } else {
      // Largest first (default): 2x2, then 2x1/1x2, then 1x1
      for (let h = reqHeight; h >= 1; h--) {
        for (let w = reqWidth; w >= 1; w--) {
          possibleSizes.push({ w, h });
        }
      }
    }
    possibleSizes = possibleSizes.flatMap(({ w, h }) =>
      w === h ? [{ w, h }] : [{ w, h }, { w: h, h: w }]
    );
    // Try to fit the largest valid rectangle first
    for (const size of possibleSizes) {
      const { w, h } = size;
      let valid = true;
      const cells: { row: number; col: number }[] = [];

      for (let r = row; r < row + h; r++) {
        for (let c = col; c < col + w; c++) {
          if (row + h > NB_ROWS || col + w > NB_COLS) { valid = false; break; }
          const cell = checkGrid[r][c];
          if (!cell) { valid = false; break; }

          if (cell.state === CellState.Disable || cell.state === CellState.Occupied) {
            valid = false;
            break;
          }
          cells.push({ row: r, col: c });
        }
        if (!valid) break;
      }

      if (valid) {
        // Return the largest rectangle that actually fits
        return {
          width: w,
          height: h,
          cells
        };
      }
    }

    return null; // no placement possible
  }

  // Try to place at a specific desired size, fall back to smaller if needed
  function getCellsForPlacementWithSize(
    row: number,
    col: number,
    desiredWidth: number,
    desiredHeight: number,
    maxWidth: number,
    maxHeight: number,
    gridToCheck?: Cell[][]
  ) {
    const checkGrid = gridToCheck || grid;

    // Build sizes list starting with desired size, then fallbacks
    const possibleSizes: { w: number; h: number }[] = [];
    
    // First try the desired size
    if (desiredWidth <= maxWidth && desiredHeight <= maxHeight) {
      possibleSizes.push({ w: desiredWidth, h: desiredHeight });
    }
    
    // Then add fallback sizes (smaller than desired, down to 1x1)
    for (let h = desiredHeight; h >= 1; h--) {
      for (let w = desiredWidth; w >= 1; w--) {
        if (w <= maxWidth && h <= maxHeight) {
          // Avoid duplicates
          if (!possibleSizes.some(s => s.w === w && s.h === h)) {
            possibleSizes.push({ w, h });
          }
        }
      }
    }

    // Try each size
    for (const size of possibleSizes) {
      const { w, h } = size;
      let valid = true;
      const cells: { row: number; col: number }[] = [];

      for (let r = row; r < row + h; r++) {
        for (let c = col; c < col + w; c++) {
          if (row + h > NB_ROWS || col + w > NB_COLS) { valid = false; break; }
          const cell = checkGrid[r][c];
          if (!cell) { valid = false; break; }

          if (cell.state === CellState.Disable || cell.state === CellState.Occupied) {
            valid = false;
            break;
          }
          cells.push({ row: r, col: c });
        }
        if (!valid) break;
      }

      if (valid) {
        return {
          width: w,
          height: h,
          cells
        };
      }
    }

    return null;
  }
}  
