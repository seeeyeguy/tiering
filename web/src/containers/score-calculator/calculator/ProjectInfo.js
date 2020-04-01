import React from "react";
import { TitledBox, EqualColumns } from "@pmo-common/react-components";

import { Select, VirtualizedSelect, InputField } from "./StyledComponents";
import { PROJECT_TYPE } from "./CostFields";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import IsActiveToggle from "./IsActiveToggle";
import DropdownOptions from "./resources/dropdowns.json";

const ProjectInfo = ({
  project,
  projects,
  projectOnChange,
  projectType,
  isActive,
  toggleIsActive,
  toggleState,
  paNumber,
  paNumberOnChange,
  opCrmID,
  opCrmIDOnChange,
  onChangeProjectType,
  sector,
  sectorOnChange,
  segment,
  segmentOnChange,
  division,
  divisionOnChange,
  majorProgram,
  majorProgramOnChange,
}) => {
  const paOrOpIdValid = !project || opCrmID || paNumber;

  return (
    <TitledBox title="Project Identification">
      <div className="columns is-mobile">
        <div className="column">
          <VirtualizedSelect
            creatable
            value={project ? { label: project, project } : null}
            options={makeSelectOptions(projects)}
            onChange={projectOnChange}
            ignoreAccents={false}
            title="Project Name"
            hoverText={project || null}
            placeholder="Enter Project Name"
          />
        </div>
        <div className="column is-4">
          <IsActiveToggle
            isActive={isActive}
            toggleIsActive={toggleIsActive}
            project={project}
            toggleState={toggleState}
          />
        </div>
      </div>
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
            title="Segment"
            options={makeSelectOptions(DropdownOptions.segment)}
            value={{
              label: segment,
              value: segment,
            }}
            onChange={segmentOnChange}
          />
          <Select
            isClearable={false}
            title="Division"
            options={makeSelectOptions(DropdownOptions.division)}
            className={
              !project || DropdownOptions.division.includes(division)
                ? ""
                : "is-invalid"
            }
            value={
              division
                ? {
                    label: division,
                    value: division,
                  }
                : {
                    label: "Defensive Solutions",
                    value: "Defensive Solutions",
                  }
            }
            onChange={divisionOnChange}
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
            title="Sector"
            options={makeSelectOptions(DropdownOptions.sector)}
            value={{
              label: sector,
              value: sector,
            }}
            onChange={sectorOnChange}
          />

          <InputField
            title="Major Program"
            value={majorProgram || ""}
            onChange={majorProgramOnChange}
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
