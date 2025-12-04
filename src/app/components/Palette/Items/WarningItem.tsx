"use client";
import { ItemInterface } from "../../models/ItemInterface";
import { AlertTriangle } from "lucide-react";

export const WarningItem: React.FC<ItemInterface> = ({  }) => {
    return (
        <div className="flex w-full items-center justify-between" >
            <div className="flex gap-2 items-center text-red-500 ">
                <AlertTriangle size={22} className="animate-pulse" />
                <span className="font-semibold tracking-wider">SYSTEM WARNINGS</span>
            </div>
      </div>
  );
};
