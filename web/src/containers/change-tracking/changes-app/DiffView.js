import React from "react";
import styled from "styled-components";
import {
  EqualColumns,
  Columns,
  Column,
  TitledBox,
} from "@pmo-common/react-components";
import moment from "moment";

import {
  Select,
  InputField,
  VibrantTitledBox,
  TextAreaField,
} from "../../../components/StyledComponents";
import IsActiveToggle from "../../score-calculator/calculator/IsActiveToggle";

const InputFactory = (title, key, val, diffs) => {
  return (
    <InputField
      title={title}
      value={val}
      className={diffs ? (diffs.includes(key) ? "is-warning" : null) : null}
      disabled
    />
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
    proposed_tier,
    proposed_tier_justification,
    override_tier,
  } = state;

  const projectType = project_type === "Pgm" ? "Program" : "IR&D";

  return (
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
            {project_type === "Proposal" ? (
              <IsActiveToggle
                isActive={true}
                disableButton={true}
                project={proj_description}
                projectType={project_type}
                disabled
              />
            ) : (
                <IsActiveToggle
                  isActive={is_active}
                  project={proj_description}
                  projectType={project_type}
                  disabled
                />
              )}
          </div>
        </div>
        <EqualColumns>
          <>
            {InputFactory("PA Number", "pa_number", pa_number, diffs)}
            {SelectFactory("Segment", "segment", segment, diffs)}
            {SelectFactory("Division", "division", division, diffs)}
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
        {InputFactory(
          "Last Edited By",
          "last_edited_by",
          last_edited_by,
          diffs
        )}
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
        {InputFactory("Calculated Impact", "impact", impact != null ? parseFloat(impact).toFixed(2) : "", diffs)}
        {InputFactory("Calculated Risk", "risk", risk != null ? parseFloat(risk).toFixed(2) : "", diffs)}
        {InputFactory(
          "Calculated Tier",
          "calculated_tier",
          calculated_tier,
          diffs
        )}
        {InputFactory("Final Tier", "final_tier", final_tier, diffs)}
      </VibrantTitledBox>
    </>
  );
};

export default DiffView;
