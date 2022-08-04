import React from "react";
import { EqualColumns, TitledBox } from "@pmo-common/react-components";
import moment from "moment";

import {
  Select,
  InputField,
  VibrantTitledBox,
  TextAreaField,
} from "components/StyledComponents";
import IsActiveToggle from "containers/score-calculator/calculator/IsActiveToggle";

import { PROJECT_TYPE } from "containers/score-calculator/calculator/CostFields";

const InputFactory = (title, key, val, diffs) => {
  return (
    <>
      {val ? (
        <InputField
          title={title}
          value={val}
          className={diffs ? (diffs.includes(key) ? "is-warning" : null) : null}
          disabled
        />
      ) : (
        <InputField title={title} value={""} disabled />
      )}
    </>
  );
};

const SelectFactory = (title, key, val, diffs) => {
  return (
    <Select
      title={title}
      value={{ label: val, value: val }}
      className={diffs ? (diffs.includes(key) ? "is-warning" : null) : null}
      isDisabled
    />
  );
};

/**
 * This component provides a read-only view into a single project
 * version instance. It is used to generate a side-by-side diff
 * view in the Change Tracking UI.
 *
 * Parameters:
 * @param state : The state of the version to render.
 * @param diffs : Optional. Expect Array of strings, which
 *                represents keys to highlight as changed.
 *                Expected use case if only the right-hand
 *                view recieves the diffs prop
 */
const DiffView = ({ state, diffs }) => {
  console.log(state);
  const {
    proj_description,
    is_active,
    pa_number,
    opportunity_id,
    segment,
    sector,
    division,
    mp,
    project_type,
    annual_revenue_in_millions,
    annual_oi_annual_gross_margin_in_millions,
    irad_current_fy_cost,
    last_edited_by,
    last_edited_at,
    contract_type,
    customer,
    schedule,
    technical,
    dependency,
    sub_k_sc,
    mr,
    strategic,
    impact,
    risk,
    calculated_tier,
    final_tier,
    auto_tier,
    proposed_tier,
    proposed_tier_justification,
    override_tier,
    combined_score,
    proposal_contract_type,
    strategic_importance,
    program_type,
    solution_type,
    sole_source,
    l3harris_role,
    strategic_beachhead,
    opportunity_type,
    business_unit,
    contract_value,
    contracts_manager,
    program_manager,
    bd_manager,
    finance_manager,
    start_date,
    end_date,
  } = state;

  const projectType =
    project_type === PROJECT_TYPE.PROGRAM
      ? "Program"
      : project_type === PROJECT_TYPE.IRAD
      ? "IR&D"
      : "Proposal";

  return (
    <>
      {/* Programs and IRADS */}
      {projectType === "Program" || projectType === "IR&D" ? (
        <>
          <TitledBox title="Project Identification">
            <div className="columns is-mobile">
              <div className="column">
                {SelectFactory(
                  "Project Name",
                  "proj_description",
                  proj_description,
                  diffs
                )}
              </div>
              <div className="column is-4">
                <IsActiveToggle
                  isActive={is_active}
                  project={proj_description}
                  projectType={project_type}
                  disabled
                />
              </div>
            </div>
            <EqualColumns>
              <>
                {InputFactory("PA Number", "pa_number", pa_number, diffs)}
                {SelectFactory("Segment", "segment", segment, diffs)}
                {SelectFactory("Division", "division", division, diffs)}
                {SelectFactory("Business Unit", "business_unit", business_unit, diffs)}
                {SelectFactory(
                  "Contracts Manager",
                  "contracts_manager",
                  contracts_manager,
                  diffs
                )}
                {SelectFactory(
                  "Program Manager",
                  "program_manager",
                  program_manager,
                  diffs
                )}
                {SelectFactory(
                  "Finance Manager",
                  "finance_manager",
                  finance_manager,
                  diffs
                )}
              </>
              <>
                {InputFactory(
                  "Opportunity / CRM ID",
                  "opportunity_id",
                  opportunity_id,
                  diffs
                )}
                {SelectFactory("Sector", "sector", sector, diffs)}
                {InputFactory("Major Program", "mp", mp, diffs)}
                {InputFactory(
                  "Contract Value",
                  "contract_value",
                  contract_value,
                  diffs
                )}
                {InputFactory("Start Date", "start_date", start_date, diffs)}
                {InputFactory("End Date", "end_date", end_date, diffs)}
              </>
            </EqualColumns>
            {SelectFactory("Project Type", "project_type", projectType, diffs)}
          </TitledBox>
          <TitledBox title="Project Cost/Revenue">
            {projectType === "Program" ? (
              <>
                {InputFactory(
                  "Annual Revenue (Millions of Dollars)",
                  "annual_revenue_in_millions",
                  annual_revenue_in_millions,
                  diffs
                )}
                {InputFactory(
                  "Annual OI/Gross Margin (Millions of Dollars)",
                  "annual_oi_annual_gross_margin_in_millions",
                  annual_oi_annual_gross_margin_in_millions,
                  diffs
                )}
              </>
            ) : (
              <>
                {InputFactory(
                  "Current FY Cost (Millions of Dollars)",
                  "irad_current_fy_cost",
                  irad_current_fy_cost,
                  diffs
                )}
              </>
            )}
          </TitledBox>
          <TitledBox title="User Identification">
            {InputFactory("Last Edited By", "last_edited_by", last_edited_by, diffs)}
            {InputFactory(
              "Last Edited At",
              "last_edited_at",
              moment(last_edited_at).calendar(),
              diffs
            )}
          </TitledBox>
          <TitledBox title="Project Status">
            {SelectFactory("Contract Type", "contract_type", contract_type, diffs)}
            {SelectFactory("Customer", "customer", customer, diffs)}
            {SelectFactory("Schedule", "schedule", schedule, diffs)}
            {SelectFactory("Technical", "technical", technical, diffs)}
            {SelectFactory("Dependency", "dependency", dependency, diffs)}
            {SelectFactory("Sub K/SC", "sub_k_sc", sub_k_sc, diffs)}
            {SelectFactory("MR", "mr", mr, diffs)}
            {SelectFactory("Strategic", "strategic", strategic, diffs)}
          </TitledBox>
          <TitledBox title="Calculation Override">
            {SelectFactory("Tier Override", "override_tier", override_tier, diffs)}
            {SelectFactory("Proposed Tier", "proposed_tier", proposed_tier, diffs)}
            <TextAreaField
              title={"Reason for Tiering Proposal"}
              value={proposed_tier_justification || ""}
              className={
                diffs
                  ? diffs.includes("proposed_tier_justification")
                    ? "is-warning"
                    : null
                  : null
              }
              disabled
            />
          </TitledBox>
          <VibrantTitledBox title="Tiering Calculation Results">
            {InputFactory(
              "Calculated Impact",
              "impact",
              impact != null ? parseFloat(impact).toFixed(2) : "",
              diffs
            )}
            {InputFactory(
              "Calculated Risk",
              "risk",
              risk != null ? parseFloat(risk).toFixed(2) : "",
              diffs
            )}
            {InputFactory("Calculated Tier", "calculated_tier", calculated_tier, diffs)}
            {InputFactory("Final Tier", "final_tier", final_tier, diffs)}
            {InputFactory("Auto Tier", "auto_tier", auto_tier, diffs)}
          </VibrantTitledBox>
        </>
      ) : (
        <>
          {/* Opportunity Tiering */}
          <TitledBox title="Project Identification">
            <div className="columns is-mobile">
              <div className="column">
                {SelectFactory(
                  "Project Name",
                  "proj_description",
                  proj_description,
                  diffs
                )}
              </div>
            </div>
            <EqualColumns>
              <>
                {InputFactory("PA Number", "pa_number", pa_number, diffs)}
                {SelectFactory("Segment", "segment", segment, diffs)}
                {SelectFactory("Division", "division", division, diffs)}
                {SelectFactory("Business Unit", "business_unit", business_unit, diffs)}
                {SelectFactory("BD Manager", "bd_manager", bd_manager, diffs)}
              </>
              <>
                {InputFactory(
                  "Opportunity / CRM ID",
                  "opportunity_id",
                  opportunity_id,
                  diffs
                )}
                {SelectFactory("Sector", "sector", sector, diffs)}
                {InputFactory("Major Program", "mp", mp, diffs)}
              </>
            </EqualColumns>
            {SelectFactory("Project Type", "project_type", projectType, diffs)}
          </TitledBox>
          <TitledBox title="Project Cost/Revenue">
            {InputFactory(
              "Proposal Value (Millions of Dollars)",
              "annual_revenue_in_millions",
              annual_revenue_in_millions,
              diffs
            )}
          </TitledBox>
          <TitledBox title="User Identification">
            {InputFactory("Last Edited By", "last_edited_by", last_edited_by, diffs)}
            {InputFactory(
              "Last Edited At",
              "last_edited_at",
              moment(last_edited_at).calendar(),
              diffs
            )}
          </TitledBox>
          <TitledBox title="Project Status">
            {SelectFactory(
              "Contract Type",
              "proposal_contract_type",
              proposal_contract_type,
              diffs
            )}
            {SelectFactory(
              "Strategic Importance",
              "strategic_importance",
              strategic_importance,
              diffs
            )}
            {SelectFactory("Program Type", "program_type", program_type, diffs)}
            {SelectFactory("Solution Type", "solution_type", solution_type, diffs)}
            {SelectFactory("Sole Source", "sole_source", sole_source, diffs)}
            {SelectFactory("L3Harris Role", "l3harris_role", l3harris_role, diffs)}
            {SelectFactory(
              "Strategic Beachhead",
              "strategic_beachhead",
              strategic_beachhead,
              diffs
            )}
            {SelectFactory(
              "Opportunity Type",
              "opportunity_type",
              opportunity_type,
              diffs
            )}
          </TitledBox>
          <TitledBox title="Calculation Override">
            {SelectFactory("Tier Override", "override_tier", override_tier, diffs)}
            {SelectFactory("Proposed Tier", "proposed_tier", proposed_tier, diffs)}
            <TextAreaField
              title={"Reason for Tiering Proposal"}
              value={proposed_tier_justification || ""}
              className={
                diffs
                  ? diffs.includes("proposed_tier_justification")
                    ? "is-warning"
                    : null
                  : null
              }
              disabled
            />
          </TitledBox>
          <VibrantTitledBox title="Tiering Calculation Results">
            {InputFactory(
              "Combined Score",
              "combined_score",
              combined_score != null ? parseFloat(combined_score).toFixed(1) : "",
              diffs
            )}
            {InputFactory("Calculated Tier", "calculated_tier", calculated_tier, diffs)}
            {InputFactory("Final Tier", "final_tier", final_tier, diffs)}
            {InputFactory("Auto Tier", "auto_tier", auto_tier, diffs)}
          </VibrantTitledBox>
        </>
      )}
    </>
  );
};

export default DiffView;
