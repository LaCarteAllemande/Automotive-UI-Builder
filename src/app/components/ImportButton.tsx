"use client";

import React, { useState } from "react";
import { FiUpload } from "react-icons/fi"; // Save & Import icons

export const ImportButton = ({ setShowModal }: { setShowModal: (arg: boolean) => void }) => {


    const handleImport = () => {
        setShowModal(true)
    };


    return (
        <>
            <button
                onClick={handleImport}
                className="
          flex items-center justify-center
          w-12 h-12
          rounded-lg
          border border-cyan-200/10
          cursor-pointer
          shadow-[0_0_20px_rgba(0,255,255,0.05)]
          text-cyan-300
        "
                title="Import layout"
            >
                <FiUpload className="w-6 h-6" />
            </button>
        </>
    )
}
