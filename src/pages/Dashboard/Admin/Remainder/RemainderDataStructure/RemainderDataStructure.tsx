import React from "react";
import RemainderComponent from "./RemainderComponent/RemainderComponent";

interface RemainderDataStructureProps {
  branchId: number;
}

const RemainderDataStructure: React.FC<RemainderDataStructureProps> = ({branchId}) => {
  return (
    <RemainderComponent branchId={branchId} />
  )
};

export default RemainderDataStructure;
