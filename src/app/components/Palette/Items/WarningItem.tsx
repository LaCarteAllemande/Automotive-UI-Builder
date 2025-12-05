"use client";
import { ItemInterface } from "../../models/ItemInterface";
import { AlertTriangle } from "lucide-react";

export const WarningItem: React.FC<ItemInterface> = ({  }) => {
    return (
        <div className="flex w-full  " >
            <div className="flex items-center justify-center w-full gap-2  text-red-500  ">
                <AlertTriangle size={32} className="animate-pulse" />

            </div>
      </div>
  );
};
