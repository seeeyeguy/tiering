/* eslint-disable camelcase */
import React from "react";
import axios from "axios";
import { EqualColumns, TitledBox } from "@pmo-common/react-components";
import { InfoField } from "../../../components/StyledComponents";
import * as TIP from "./ToolTipText";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import API from "../../../utils/api";

const StatusSelect = ({
  title,
  hoverText,
  value,
  project,
  optionsArr,
  ...rest
}) => {
  const invalid = project != null && value == null;
  return (
    <InfoField
      title={title}
      hoverText={hoverText}
      isSelect
      className={invalid ? "is-invalid" : ""}
      isClearable={false}
      options={makeSelectOptions(optionsArr)}
      value={value ? { label: value, value } : null}
      {...rest}
    />
  );
};

const PRIORITY_MAP = {
  "Segment Priority": "9 - High",
  "Sector Priority": "5 - Medium",
  "Division Priority": "3 - Low",
  Other: "1 - Very Low",
};

const STRAT_IMPORTANCE_MAP = {
  "9 - High": 4,
  "5 - Medium": 3,
  "3 - Low": 2,
  "1 - Very Low": 1,
};

const ProposalProjectStatus = ({
  project,
  projectName,
  sector,
  proposalContractType,
  proposalContractTypes,
  proposalContractTypeOnChange,
  strategicImportance,
  strategicImportances,
  strategicImportanceOnChange,
  programType,
  programTypes,
  programTypeOnChange,
  solutionType,
  solutionTypes,
  solutionTypeOnChange,
  soleSource,
  soleSources,
  soleSourceOnChange,
  l3HarrisRole,
  l3HarrisRoles,
  l3HarrisRoleOnChange,
  forceCreateNew,
  strategicBeachhead,
  strategicBeachheads,
  strategicBeachheadOnChange,
  opportunityType,
  opportunityTypes,
  opportunityTypeOnChange,
}) => {
  // Changes Strategic Importance to match the Pursuit Priority excel file
  React.useEffect(() => {
    axios
      .post(API.SCORE_CALCULATOR.v1.FETCH_STRATEGIC_IMPORTANCE, {
        opportunity_name: projectName,
        sector: sector,
      })
      .then(resp => {
        /*
          Do not update Strategic Importance if it is lower
          PRIORITY_MAP maps to strategic importance dropdown option
          STRAT_IMPORTANCE_MAP maps to integer for comparison of the
          dropdown options to determine if the strategic importance
          in the response is greater than or equal to the current
          strategic importance
        */
        if (
          resp.status === 200 &&
          resp.data.StrategicImportance &&
          STRAT_IMPORTANCE_MAP[PRIORITY_MAP[resp.data.StrategicImportance]] >=
            STRAT_IMPORTANCE_MAP[strategicImportance]
        ) {
          strategicImportanceOnChange({
            value: PRIORITY_MAP[resp.data.StrategicImportance],
          });
        }
      });
  }, [sector, projectName]);

  return (
    <TitledBox title="Proposal Project Status">
      <EqualColumns>
        <>
          <StatusSelect
            inputId="contract-type-select"
            title="Contract Type"
            hoverText={TIP.contractTypeToolTip}
            value={proposalContractType}
            project={project}
            optionsArr={proposalContractTypes}
            onChange={proposalContractTypeOnChange}
            isDisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="Strategic Importance"
            hoverText={TIP.strategicToolTip}
            value={strategicImportance}
            project={project}
            optionsArr={strategicImportances}
            onChange={strategicImportanceOnChange}
            isDisabled={true}
          />
          <StatusSelect
            title="Program Type"
            hoverText={TIP.programTypeToolTip}
            value={programType}
            project={project}
            optionsArr={programTypes}
            onChange={programTypeOnChange}
            isDisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="Solution Type"
            hoverText={TIP.solutionTypeToolTip}
            value={solutionType}
            project={project}
            optionsArr={solutionTypes}
            onChange={solutionTypeOnChange}
            isDisabled={!(project || forceCreateNew)}
          />
        </>
        <>
          <StatusSelect
            title="Sole Source"
            hoverText={TIP.soleSourceToolTip}
            value={soleSource}
            project={project}
            optionsArr={soleSources}
            onChange={soleSourceOnChange}
            isDisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="L3Harris Role"
            hoverText={TIP.l3HarrisRoleToolTip}
            value={l3HarrisRole}
            project={project}
            optionsArr={l3HarrisRoles}
            onChange={l3HarrisRoleOnChange}
            isDisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="Strategic Beachhead"
            hoverText={TIP.strategicBeachheadTooltip}
            value={strategicBeachhead}
            project={project}
            optionsArr={strategicBeachheads}
            onChange={strategicBeachheadOnChange}
            isDisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="Opportunity Type"
            hoverText={TIP.opportunityTypeTooltip}
            value={opportunityType}
            project={project}
            optionsArr={opportunityTypes}
            onChange={opportunityTypeOnChange}
            isDisabled={!(project || forceCreateNew)}
          />
        </>
      </EqualColumns>
    </TitledBox>
  );
};

export default ProposalProjectStatus;
