import React from "react";
import { TitledBox, InputField } from "@pmo-common/react-components";

import { Select, VirtualizedSelect } from "./StyledComponents";
import { PROJECT_TYPE } from "./CostFields";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import DropdownOptions from "./resources/dropdowns.json";

const ProjectInfo = ({
  project,
  projects,
  projectOnChange,
  onChangeProjectType,
}) => {
  return (
    <TitledBox title="Project Identification">
      <VirtualizedSelect
        creatable
        isClearable={false}
        value={project ? { label: project, project } : null}
        options={makeSelectOptions(projects)}
        onChange={projectOnChange}
        ignoreAccents={false}
        title="Project Name"
        placeholder="Enter Project Name"
      />
      <div className="columns">
        <div className="column">
          <InputField title="PA Number" />
          <Select
            isClearable={false}
            title="Project Type"
            onChange={onChangeProjectType}
            options={[
              { label: "Program", value: PROJECT_TYPE.PROGRAM },
              { label: "IR&D", value: PROJECT_TYPE.IRAD },
            ]}
            defaultValue={{ label: "Program", value: PROJECT_TYPE.PROGRAM }}
          />
        </div>
        <div className="column">
          <Select
            isClearable={false}
            title="Sector"
            options={makeSelectOptions(DropdownOptions.sector)}
            defaultValue={{
              label: "Electronic_Warfare",
              value: "Electronic_Warfare",
            }}
          />
          <Select
            isClearable={false}
            title="Segment"
            options={makeSelectOptions(DropdownOptions.segment)}
            defaultValue={{ label: "SAS", value: "SAS" }}
          />
        </div>
      </div>
    </TitledBox>
  );
};

export default ProjectInfo;
