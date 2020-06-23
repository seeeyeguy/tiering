import React from "react";

import { TitledBox } from "@pmo-common/react-components";
import { InputField } from "../../../components/StyledComponents";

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
          step="0.1"
          value={iradCost || ""}
          onChange={iradCostOnChange}
          disabled={!project}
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
            step="0.1"
            value={programRevenue || ""}
            onChange={programRevenueOnChange}
            disabled={!project}
          />
          <InputField
            title="Annual OI/Gross Margin (Millions of Dollars)"
            className={
              project && (!programOI || Number.isNaN(parseFloat(programOI)))
                ? "is-invalid"
                : ""
            }
            type="number"
            step="0.1"
            value={programOI || ""}
            onChange={programOIOnChange}
            disabled={!project}
          />
        </>
      )}
    </TitledBox>
  );
};

export default CostFields;
