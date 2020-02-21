import React from "react";
import { TitledBox, EqualColumns } from "@pmo-common/react-components";

import { Select, VirtualizedSelect, InputField } from "./StyledComponents";
import { PROJECT_TYPE } from "./CostFields";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import DropdownOptions from "./resources/dropdowns.json";

const ProjectInfo = ({
  project,
  projects,
  projectOnChange,
  projectType,
  paNumber,
  paNumberOnChange,
  opCrmID,
  opCrmIDOnChange,
  onChangeProjectType,
  sector,

  sectorOnChange,
  segment,
  segmentOnChange,
}) => {
  const paOrOpIdValid = !project || opCrmID || paNumber;

  return (
    <TitledBox title="Project Identification">
      <VirtualizedSelect
        creatable
        value={project ? { label: project, project } : null}
        options={makeSelectOptions(projects)}
        onChange={projectOnChange}
        ignoreAccents={false}
        title="Project Name"
        placeholder="Enter Project Name"
      />
      <EqualColumns>
        <>
          <InputField
            className={paOrOpIdValid ? "" : "is-invalid"}
            placeholder={
              paOrOpIdValid ? "" : "Either PA or Opportunity ID is required"
            }
            title="PA Number"
            value={paNumber || ""}
            onChange={paNumberOnChange}
          />
          <Select
            isClearable={false}
            title="Sector"
            options={makeSelectOptions(DropdownOptions.sector)}
            value={{
              label: sector,
              value: sector,
            }}
            onChange={sectorOnChange}
          />
        </>
        <>
          <InputField
            title="Opportunity / CRM ID"
            className={paOrOpIdValid ? "" : "is-invalid"}
            placeholder={
              paOrOpIdValid ? "" : "Either PA or Opportunity ID is required"
            }
            value={opCrmID || ""}
            onChange={opCrmIDOnChange}
          />

          <Select
            isClearable={false}
            title="Segment"
            options={makeSelectOptions(DropdownOptions.segment)}
            value={{
              label: segment,
              value: segment,
            }}
            onChange={segmentOnChange}
          />
        </>
      </EqualColumns>
      <Select
        isClearable={false}
        title="Project Type"
        value={
          projectType === PROJECT_TYPE.PROGRAM
            ? { label: "Program", value: PROJECT_TYPE.PROGRAM }
            : { label: "IR&D", value: PROJECT_TYPE.IRAD }
        }
        onChange={onChangeProjectType}
        options={[
          { label: "Program", value: PROJECT_TYPE.PROGRAM },
          { label: "IR&D", value: PROJECT_TYPE.IRAD },
        ]}
      />
    </TitledBox>
  );
};

export default ProjectInfo;
