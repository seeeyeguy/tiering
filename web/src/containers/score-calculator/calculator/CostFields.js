import React from "react";

import { TitledBox, InputField } from "@pmo-common/react-components";

export const PROJECT_TYPE = {
  IRAD: "IRAD",
  PROGRAM: "Pgm",
};

const CostFields = ({ projectType, iradCost, programRevenue, programOI }) => {
  return (
    <TitledBox title="Project Cost/Revenue">
      {projectType === PROJECT_TYPE.IRAD ? (
        <InputField
          title="Current FY Cost (Millions of Dollars)"
          type="number"
          step="0.01"
          value={iradCost}
        />
      ) : (
        <>
          <InputField
            title="Annual Revenue (Millions of Dollars)"
            type="number"
            step="0.01"
            value={programRevenue}
          />
          <InputField
            title="Annual OI/Gross Margin (Millions of Dollars)"
            type="number"
            step="0.01"
            value={programOI}
          />
        </>
      )}
    </TitledBox>
  );
};

export default CostFields;
