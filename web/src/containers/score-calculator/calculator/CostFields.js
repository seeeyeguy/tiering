import React from "react";

import { TitledBox } from "@pmo-common/react-components";
import { InputField } from "./StyledComponents";

export const PROJECT_TYPE = {
  IRAD: "IRAD",
  PROGRAM: "Pgm",
};

const CostFields = ({
  project,
  projectType,
  iradCost,
  iradCostOnChange,
  programRevenue,
  programRevenueOnChange,
  programOI,
  programOIOnChange,
}) => {
  return (
    <TitledBox title="Project Cost/Revenue">
      {projectType === PROJECT_TYPE.IRAD ? (
        <InputField
          title="Current FY Cost (Millions of Dollars)"
          className={
            project && (!iradCost || Number.isNaN(parseFloat(iradCost)))
              ? "is-invalid"
              : ""
          }
          type="number"
          step="0.01"
          value={iradCost || ""}
          onChange={iradCostOnChange}
        />
      ) : (
        <>
          <InputField
            title="Annual Revenue (Millions of Dollars)"
            className={
              project &&
              (!programRevenue || Number.isNaN(parseFloat(programRevenue)))
                ? "is-invalid"
                : ""
            }
            type="number"
            step="0.01"
            value={programRevenue || ""}
            onChange={programRevenueOnChange}
          />
          <InputField
            title="Annual OI/Gross Margin (Millions of Dollars)"
            className={
              project && (!programOI || Number.isNaN(parseFloat(programOI)))
                ? "is-invalid"
                : ""
            }
            type="number"
            step="0.01"
            value={programOI || ""}
            onChange={programOIOnChange}
          />
        </>
      )}
    </TitledBox>
  );
};

export default CostFields;
