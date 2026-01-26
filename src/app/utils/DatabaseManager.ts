import { Cell } from "../components/models/Cell";
import { v4 as uuidv4 } from "uuid";
import { createClient } from "@supabase/supabase-js";
import { CellDBRecord } from "../components/models/CellDBRecord";

export const saveLayout = async (grid: Cell[][], gridId: string) => {
    if (!gridId) throw new Error("gridId is required to save grid");

    const cellsToInsert: CellDBRecord[] = grid.flatMap((row, y) =>
    row.map((cell, x) => {
      if (!cell) return null;
      return {
        grid_id: gridId!,
        pos_x: x,
        pos_y: y,
        component_id: cell.id,
        width: cell.width,
        height: cell.height,
        state: cell.state,
      };
    }).filter((c): c is CellDBRecord => c !== null) // <- type guard
  );

    if (cellsToInsert.length === 0) return [];

    const gridData = {
        id: gridId,
        owner_id: uuidv4(),
    };

    const { error: gridError } = await supabase.from("grids").upsert(gridData);
    if (gridError) throw gridError;


    const { data, error } = await supabase
    .from("cells")
    .upsert(cellsToInsert as CellDBRecord[], {
      // onConflict can accept string[] directly
      onConflict: ["grid_id", "pos_x", "pos_y"] as unknown as string, 
    });
  
  if (error) throw error;
  

    return data;
};

export const fetchSavedLayouts = async () => {
    const { data, error } = await supabase
      .from("grids")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching grids:", error.message);
    } else {
        return data
      
    }
  };

/**
 * Fetches all cells for a grid and reconstructs the 2D grid structure
 */
export const loadGridById = async (gridId: number): Promise<Cell[][]> => {
    const { data, error } = await supabase
        .from("cells")
        .select("*")
        .eq("grid_id", gridId);

    if (error) throw new Error(error.message);

    const cells = data as CellDBRecord[];

    if (!cells || cells.length === 0) return [];

    // Find grid size
    const maxX = Math.max(...cells.map(c => c.pos_x));
    const maxY = Math.max(...cells.map(c => c.pos_y));

    // Initialize empty matrix with nulls
    const grid: Cell[][] = Array(maxY + 1)
        .fill(null)
        .map(() => Array(maxX + 1).fill(null));

    // Place cells back in correct positions
    for (const item of cells) {
        grid[item.pos_y][item.pos_x] = {
            id: item.component_id,
            width: item.width,
            height: item.height,
            state: item.state
        };
    }

    return grid;
};


// Get Supabase credentials from environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing Supabase environment variables. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file."
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);