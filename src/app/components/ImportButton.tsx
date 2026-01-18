"use client";

import React from "react";
import { FiUpload } from "react-icons/fi";
import { ActionButton } from "./ActionButton";

export const ImportButton = ({ setShowModal }: { setShowModal: (arg: boolean) => void }) => {

  const handleImport = () => {
    setShowModal(true)
  };

  return (
    <ActionButton onClick={handleImport} title="Import layout">
      <FiUpload className="w-5 h-5" />
    </ActionButton>
  );
};
