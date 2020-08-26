import React from "react";
import { EqualColumns } from "@pmo-common/react-components";

import { Select } from "../../../components/StyledComponents";

const DiffControls = ({
  programs,
  selectedProgram,
  setSelectedProgram,
  revisions,
  leftRevision,
  rightRevision,
  setLeftRevision,
  setRightRevision,
}) => {
  console.log("REVISIONS");
  console.log(revisions);

  if (Array.isArray(revisions)) {
    console.log("Array.isArray(revisions) TRUE");
  } else {
    console.log("NOT Array.isArray(revisions)");
    console.log(revisions.length);
  }
  return (
    <EqualColumns>
      <Select
        title="Select Program"
        options={programs.map(opt => ({ label: opt, value: opt }))}
        value={
          selectedProgram
            ? { label: selectedProgram, value: selectedProgram }
            : null
        }
        onChange={opt => setSelectedProgram(opt.value)}
        isClearable={false}
      />
      <Select
        title="Select 1st (Left) Revision"
        options={
          revisions && Array.isArray(revisions)
            ? revisions.map(opt => ({ label: opt.comment, value: opt }))
            : []
        }
        value={
          leftRevision
            ? { label: leftRevision.comment, value: leftRevision }
            : null
        }
        onChange={opt => setLeftRevision(opt.value)}
        isClearable={false}
      />
      <Select
        title="Select 2nd (Right) Revision"
        options={
          revisions && Array.isArray(revisions)
            ? revisions.map(opt => ({ label: opt.comment, value: opt }))
            : []
        }
        value={
          rightRevision
            ? { label: rightRevision.comment, value: rightRevision }
            : null
        }
        onChange={opt => setRightRevision(opt.value)}
        isClearable={false}
      />
    </EqualColumns>
  );
};

export default DiffControls;
