"use client";

import { createContext, useContext, ReactNode, useCallback } from "react";
import { Cell } from "../components/models/Cell";
import { ComponentData } from "../components/models/ComponentData";
import { CellState } from "../components/models/CellState";

const NB_ROWS = 3;
const NB_COLS = 7;

export interface GridState {
  rows: number;
  cols: number;
  cells: {
    row: number;
    col: number;
    componentId: string | null;
    state: CellState;
    width: number;
    height: number;
  }[];
}

interface LayoutActionsContextType {
  grid: Cell[][];
  paletteItems: ComponentData[];
  placeComponent: (componentId: string, row: number, col: number) => { success: boolean; message: string };
  removeComponent: (row: number, col: number) => { success: boolean; message: string };
  moveComponent: (fromRow: number, fromCol: number, toRow: number, toCol: number) => { success: boolean; message: string };
  getGridState: () => GridState;
}

const LayoutActionsContext = createContext<LayoutActionsContextType | null>(null);

interface LayoutActionsProviderProps {
  children: ReactNode;
  grid: Cell[][];
  setGrid: React.Dispatch<React.SetStateAction<Cell[][]>>;
  paletteItems: ComponentData[];
  setPaletteItems: React.Dispatch<React.SetStateAction<ComponentData[]>>;
}

export function LayoutActionsProvider({
  children,
  grid,
  setGrid,
  paletteItems,
  setPaletteItems,
}: LayoutActionsProviderProps) {

  const getCellsForPlacement = useCallback((
    row: number,
    col: number,
    reqWidth: number,
    reqHeight: number,
    gridToCheck?: Cell[][]
  ) => {
    const checkGrid = gridToCheck || grid;

    let possibleSizes: { w: number; h: number }[] = [];

    // Try largest sizes first (standard grid behavior)
    // Components use maximum size when space allows, smaller when constrained
    for (let h = reqHeight; h >= 1; h--) {
      for (let w = reqWidth; w >= 1; w--) {
        possibleSizes.push({ w, h });
      }
    }
    // Add alternate orientations for non-square sizes
    possibleSizes = possibleSizes.flatMap(({ w, h }) =>
      w === h ? [{ w, h }] : [{ w, h }, { w: h, h: w }]
    );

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
  }, [grid]);

  const placeComponent = useCallback((componentId: string, row: number, col: number): { success: boolean; message: string } => {
    const component = paletteItems.find(item => item.id === componentId);

    if (!component) {
      return { success: false, message: `Component "${componentId}" not found` };
    }

    if (component.inUse) {
      return { success: false, message: `Component "${component.label}" is already in use on the grid` };
    }

    if (row < 0 || row >= NB_ROWS || col < 0 || col >= NB_COLS) {
      return { success: false, message: `Invalid position: row ${row}, col ${col}. Grid is ${NB_ROWS}x${NB_COLS}` };
    }

    // Force fuel gauge to always be 1x1
    const maxW = componentId === "fuel" ? 1 : component.maxW;
    const maxH = componentId === "fuel" ? 1 : component.maxH;

    const placement = getCellsForPlacement(row, col, maxW, maxH);

    if (!placement) {
      return { success: false, message: `Cannot place "${component.label}" at row ${row}, col ${col} - not enough space or cells occupied` };
    }

    setGrid((prevGrid) => {
      const newGrid = prevGrid.map((r) => [...r]);

      // Force fuel gauge to always be 1x1
      const finalWidth = componentId === "fuel" ? 1 : placement.width;
      const finalHeight = componentId === "fuel" ? 1 : placement.height;

      newGrid[row][col] = {
        id: component.id,
        width: finalWidth,
        height: finalHeight,
        state: CellState.Occupied
      };

      for (let r = row; r < row + finalHeight; r++) {
        for (let c = col; c < col + finalWidth; c++) {
          if (r < NB_ROWS && c < NB_COLS) {
            const cell = newGrid[r][c];
            if ((r !== row || c !== col) && cell) {
              cell.state = CellState.Disable;
            }
          }
        }
      }

      return newGrid;
    });

    setPaletteItems(prev =>
      prev.map(item =>
        item.id === componentId ? { ...item, inUse: true } : item
      )
    );

    const finalWidth = componentId === "fuel" ? 1 : placement.width;
    const finalHeight = componentId === "fuel" ? 1 : placement.height;
    return { success: true, message: `Placed "${component.label}" at row ${row}, col ${col} (${finalWidth}x${finalHeight})` };
  }, [paletteItems, getCellsForPlacement, setGrid, setPaletteItems]);

  const removeComponent = useCallback((row: number, col: number): { success: boolean; message: string } => {
    if (row < 0 || row >= NB_ROWS || col < 0 || col >= NB_COLS) {
      return { success: false, message: `Invalid position: row ${row}, col ${col}` };
    }

    const cell = grid[row][col];

    if (!cell || cell.state !== CellState.Occupied) {
      return { success: false, message: `No component found at row ${row}, col ${col}` };
    }

    const component = paletteItems.find(item => item.id === cell.id);
    const componentName = component?.label || cell.id;

    setGrid(prevGrid => {
      const newGrid = prevGrid.map((gridRow) => [...gridRow]);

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

      return newGrid;
    });

    setPaletteItems(prev =>
      prev.map(item =>
        item.id === cell.id ? { ...item, inUse: false } : item
      )
    );

    return { success: true, message: `Removed "${componentName}" from row ${row}, col ${col}` };
  }, [grid, paletteItems, setGrid, setPaletteItems]);

  const moveComponent = useCallback((fromRow: number, fromCol: number, toRow: number, toCol: number): { success: boolean; message: string } => {
    if (fromRow < 0 || fromRow >= NB_ROWS || fromCol < 0 || fromCol >= NB_COLS) {
      return { success: false, message: `Invalid source position: row ${fromRow}, col ${fromCol}` };
    }

    if (toRow < 0 || toRow >= NB_ROWS || toCol < 0 || toCol >= NB_COLS) {
      return { success: false, message: `Invalid destination position: row ${toRow}, col ${toCol}` };
    }

    const cell = grid[fromRow][fromCol];

    if (!cell || cell.state !== CellState.Occupied) {
      return { success: false, message: `No component found at row ${fromRow}, col ${fromCol}` };
    }

    const component = paletteItems.find(item => item.id === cell.id);
    const componentName = component?.label || cell.id;

    // Create temporary grid with component removed
    const tempGrid = grid.map((gridRow, r) =>
      gridRow.map((gridCell, c) => {
        if (r >= fromRow && r < fromRow + cell.height &&
            c >= fromCol && c < fromCol + cell.width) {
          return {
            id: `${r}-${c}`,
            width: 1,
            height: 1,
            state: CellState.Enable,
          };
        }
        return gridCell;
      })
    );

    const paletteItem = paletteItems.find(i => i.id === cell.id);
    if (!paletteItem) {
      return { success: false, message: `Component configuration not found for "${cell.id}"` };
    }

    // Force fuel gauge to always be 1x1
    const maxW = cell.id === "fuel" ? 1 : paletteItem.maxW;
    const maxH = cell.id === "fuel" ? 1 : paletteItem.maxH;

    const placement = getCellsForPlacement(toRow, toCol, maxW, maxH, tempGrid);

    if (!placement) {
      return { success: false, message: `Cannot move "${componentName}" to row ${toRow}, col ${toCol} - not enough space or cells occupied` };
    }

    setGrid(prevGrid => {
      const newGrid = prevGrid.map((gridRow) => [...gridRow]);

      // Remove from old position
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

      // Force fuel gauge to always be 1x1
      const finalWidth = cell.id === "fuel" ? 1 : placement.width;
      const finalHeight = cell.id === "fuel" ? 1 : placement.height;

      // Place at new position
      newGrid[toRow][toCol] = {
        id: cell.id,
        width: finalWidth,
        height: finalHeight,
        state: CellState.Occupied,
      };

      // Disable cells occupied by the component
      for (let r = toRow; r < toRow + finalHeight; r++) {
        for (let c = toCol; c < toCol + finalWidth; c++) {
          const cell = newGrid[r]?.[c];
          if ((r !== toRow || c !== toCol) && r < NB_ROWS && c < NB_COLS && cell) {
            cell.state = CellState.Disable;
          }
        }
      }

      return newGrid;
    });

    return { success: true, message: `Moved "${componentName}" from row ${fromRow}, col ${fromCol} to row ${toRow}, col ${toCol}` };
  }, [grid, paletteItems, getCellsForPlacement, setGrid]);

  const getGridState = useCallback((): GridState => {
    const cells: GridState["cells"] = [];

    for (let row = 0; row < NB_ROWS; row++) {
      for (let col = 0; col < NB_COLS; col++) {
        const cell = grid[row]?.[col];
        if (cell) {
          cells.push({
            row,
            col,
            componentId: cell.state === CellState.Occupied ? cell.id : null,
            state: cell.state,
            width: cell.width,
            height: cell.height,
          });
        }
      }
    }

    return {
      rows: NB_ROWS,
      cols: NB_COLS,
      cells,
    };
  }, [grid]);

  return (
    <LayoutActionsContext.Provider
      value={{
        grid,
        paletteItems,
        placeComponent,
        removeComponent,
        moveComponent,
        getGridState,
      }}
    >
      {children}
    </LayoutActionsContext.Provider>
  );
}

export function useLayoutActions() {
  const context = useContext(LayoutActionsContext);
  if (!context) {
    throw new Error("useLayoutActions must be used within a LayoutActionsProvider");
  }
  return context;
}
