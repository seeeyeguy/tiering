import React from "react";

import { TitledBox, InputField } from "@pmo-common/react-components";

import { Select } from "./StyledComponents";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import DropdownOptions from "./resources/dropdowns.json";

const ProjectInfo = ({
  division,
  divisionOnChange,
  majorProgram,
  majorProgramOnChange,
}) => {
  return (
    <TitledBox title="Optional Project Information">
      <div className="columns">
        <div className="column">
          <Select
            isClearable={false}
            title="Division"
            options={makeSelectOptions(DropdownOptions.division)}
            menuPlacement="auto"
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
        </div>
        <div className="column">
          <InputField
            title="Major Program"
            value={majorProgram || ""}
            onChange={majorProgramOnChange}
          />
        </div>
      </div>
    </TitledBox>
  );
};

export default ProjectInfo;
