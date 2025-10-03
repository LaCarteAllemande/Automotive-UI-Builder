import React from "react";

interface GridContainerProps {
  children: React.ReactNode;
}

const GridContainer: React.FC<GridContainerProps> = ({ children }) => {
  return (
    <div className="p-4 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors duration-200 shadow-sm cursor-pointer">
      {children}
    </div>
  );
};

export default GridContainer;