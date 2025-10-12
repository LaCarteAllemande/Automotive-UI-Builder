import { CellState } from "./CellState";

export type Cell = null | {
    id: string;
    width: number;
    height: number;
    state: CellState
  };