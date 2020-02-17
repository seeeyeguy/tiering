import React from "react";

import { TitledBox, InputField } from "@pmo-common/react-components";

import { Select } from "./StyledComponents";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import DropdownOptions from "./resources/dropdowns.json";

const ProjectInfo = () => {
  return (
    <TitledBox title="Optional Project Information">
      <InputField title="Opportunity / CRM ID" />
      <div className="columns">
        <div className="column">
          <Select
            isClearable={false}
            title="Division"
            options={makeSelectOptions(DropdownOptions.division)}
            menuPlacement="auto"
          />
        </div>
        <div className="column">
          <InputField title="Major Program" />
        </div>
      </div>
    </TitledBox>
  );
};

export default ProjectInfo;
