import React from "react";

import { TitledBox } from "@pmo-common/react-components";
import { InputField } from "../../../components/StyledComponents";

export const PROJECT_TYPE = {
  IRAD: "IRAD",
  PROGRAM: "Pgm",
  PROPOSAL: "Proposal",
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
  forceCreateNew,
}) => {
  return (
    <TitledBox title="Project Cost/Revenue/Value">
      {projectType === PROJECT_TYPE.IRAD ? (
        <InputField
          id="costfields_irad_cost"
          title="Current FY Cost (Millions of Dollars)"
          className={
            !iradCost || Number.isNaN(parseFloat(iradCost)) ? "is-invalid" : ""
          }
          type="number"
          step="0.1"
          value={iradCost || ""}
          onChange={iradCostOnChange}
          disabled={!(project || forceCreateNew)}
          data-testid="irad_cost_field"
          debounce
        />
      ) : (
        <>
          {projectType === PROJECT_TYPE.PROGRAM ? (
            <>
              <InputField
                id="costfields_program_revenue"
                title="Annual Revenue (Millions of Dollars)"
                className={
                  !programRevenue || Number.isNaN(parseFloat(programRevenue))
                    ? "is-invalid"
                    : ""
                }
                type="number"
                step="0.1"
                value={programRevenue || ""}
                onChange={programRevenueOnChange}
                disabled={!(project || forceCreateNew)}
                data-testid="program_revenue_field"
                debounce
              />
              <InputField
                id="costfields_program_oi"
                title="Annual OI/Gross Margin (Millions of Dollars)"
                className={
                  !programOI || Number.isNaN(parseFloat(programOI)) ? "is-invalid" : ""
                }
                type="number"
                step="0.1"
                value={programOI || ""}
                onChange={programOIOnChange}
                disabled={!(project || forceCreateNew)}
                data-testid="program_oi_field"
                debounce
              />
            </>
          ) : (
            <InputField
              id="costfields_proposal_value"
              title="Proposal Value (Millions of Dollars)"
              className={
                !programRevenue || Number.isNaN(parseFloat(programRevenue))
                  ? "is-invalid"
                  : ""
              }
              type="number"
              step="0.1"
              value={programRevenue || ""}
              onChange={programRevenueOnChange}
              disabled={!(project || forceCreateNew)}
              data-testid="proposal_value_field"
              debounce
            />
          )}
        </>
      )}
    </TitledBox>
  );
};

export default CostFields;
