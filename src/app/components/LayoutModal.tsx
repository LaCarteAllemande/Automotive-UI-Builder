import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Cell } from "./models/Cell";
import { fetchSavedLayouts, loadGridById } from "../utils/DatabaseManager";

interface GridInfo {
  id: number;
  owner_id: string;
  created_at?: string;
}


export const LayoutModal = ({
  setShowModal,
  setGrid
}: {
  setShowModal: (arg: boolean) => void;
  setGrid: (arg: Cell[][]) => void;
}) => {
  const [savedLayouts, setSavedLayouts] = useState<GridInfo[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadLayouts = async () => {
      setLoading(true);
      const layouts = await fetchSavedLayouts();
      if (!layouts) {
        setSavedLayouts([]);
        return;
    }
      setSavedLayouts(layouts);
      setLoading(false);
    };
  
    loadLayouts();
  }, []);

  const handleSelectLayout = async (gridId: number) => {
    console.log("Selected layout:", gridId);
    setShowModal(false);
    const loadedGrid = await loadGridById(gridId);
    console.log("loaded", loadedGrid);
    
    setGrid(loadedGrid)

  };



  return (
    <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center z-[100] bg-black/60 backdrop-blur-sm">
      <div className="bg-gray-900 w-full h-full max-w-6/10 max-h-7/10 flex flex-col text-white rounded-lg p-6 shadow-lg relative">

        {/* Close Button */}
        <button
          className="absolute top-2 right-2 p-1 hover:bg-gray-700 rounded"
          onClick={() => setShowModal(false)}
        >
          <X size={20} />
        </button>

        <h2 className="text-lg font-bold mb-4 text-center">
          Select a Saved Layout
        </h2>

        {/* SHOW LOADING */}
        {loading && <div className="text-center py-4">Loading...</div>}

        {/* SHOW IF EMPTY */}
        {!loading && savedLayouts.length === 0 && (
          <div className="text-center py-4 text-gray-400">
            No saved layouts found.
          </div>
        )}

        {/* LIST */}
        {!loading && savedLayouts.length > 0 && (
          <ul className="space-y-2 overflow-y-auto  scrollbar-thin scrollbar-thumb-gray-700">
            {savedLayouts.map((layout) => (
              <li key={layout.id}>
                <button
                  onClick={() => handleSelectLayout(layout.id)}
                  className="w-full text-left px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded transition"
                >
                  <div className="font-semibold">Layout #{layout.id}</div>
                  <div className="text-xs text-gray-400">
                    {layout.created_at
                      ? new Date(layout.created_at).toLocaleString()
                      : "No timestamp"}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
