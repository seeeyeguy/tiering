/* eslint-disable camelcase */
import React from "react";
import axios from "axios";
import { EqualColumns, TitledBox } from "@pmo-common/react-components";
import { useLoadProposalDropdownsQuery } from "services/api";
import { InfoField } from "../../../components/StyledComponents";
import * as TIP from "./ToolTipText";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import API from "../../../utils/api";
import { defaultProposalDropdowns } from "./hooks/useDropdowns";

const StatusSelect = ({ title, hoverText, value, project, optionsArr, ...rest }) => {
  const invalid = project != null && (value == null || value?.length === 0);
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
  strategicImportance,
  programType,
  solutionType,
  soleSource,
  l3HarrisRole,
  forceCreateNew,
  strategicBeachhead,
  opportunityType,
  onFieldChange,
}) => {
  const { dropdowns } = useLoadProposalDropdownsQuery(undefined, {
    selectFromResult: ({ data }) => ({
      dropdowns: data ?? defaultProposalDropdowns,
    }),
  });
  // Changes Strategic Importance to match the Pursuit Priority excel file
  React.useEffect(() => {
    axios
      .post(API.SCORE_CALCULATOR.v1.FETCH_STRATEGIC_IMPORTANCE, {
        opportunity_name: projectName,
        sector,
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
          onFieldChange("strategic_importance")({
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
            id="proposalprojectstatus_contract_type"
            className={proposalContractType ? "" : "is-invalid"}
            inputId="contract-type-select"
            title="Contract Type"
            hoverText={TIP.contractTypeToolTip}
            value={proposalContractType}
            project={project}
            optionsArr={dropdowns.proposal_contract_types}
            onChange={onFieldChange("proposal_contract_type")}
            isDisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            id="proposalprojectstatus_strategic_importance"
            title="Strategic Importance"
            hoverText={TIP.strategicToolTip}
            value={strategicImportance}
            project={project}
            optionsArr={dropdowns.strategic_importances}
            onChange={onFieldChange("strategic_importance")}
            isDisabled
          />
          <StatusSelect
            id="proposalprojectstatus_program_type"
            title="Program Type"
            hoverText={TIP.programTypeToolTip}
            value={programType}
            project={project}
            optionsArr={dropdowns.program_types}
            onChange={onFieldChange("program_type")}
            isDisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            id="proposalprojectstatus_solution_type"
            title="Solution Type"
            hoverText={TIP.solutionTypeToolTip}
            value={solutionType}
            project={project}
            optionsArr={dropdowns.solution_types}
            onChange={onFieldChange("solution_type")}
            isDisabled={!(project || forceCreateNew)}
          />
        </>
        <>
          <StatusSelect
            id="proposalprojectstatus_sole_source"
            className={soleSource ? "" : "is-invalid"}
            title="Sole Source"
            hoverText={TIP.soleSourceToolTip}
            value={soleSource}
            project={project}
            optionsArr={dropdowns.sole_sources}
            onChange={onFieldChange("sole_source")}
            isDisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            id="proposalprojectstatus_l3Harris_role"
            className={l3HarrisRole ? "" : "is-invalid"}
            title="L3Harris Role"
            hoverText={TIP.l3HarrisRoleToolTip}
            value={l3HarrisRole}
            project={project}
            optionsArr={dropdowns.l3harris_roles}
            onChange={onFieldChange("l3harris_role")}
            isDisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            id="proposalprojectstatus_strategic_beachhead"
            title="Strategic Beachhead"
            hoverText={TIP.strategicBeachheadTooltip}
            value={strategicBeachhead}
            project={project}
            optionsArr={dropdowns.strategic_beachheads}
            onChange={onFieldChange("strategic_beachhead")}
            isDisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            id="proposalprojectstatus_opportunity_type"
            className={opportunityType ? "" : "is-invalid"}
            title="Opportunity Type"
            hoverText={TIP.opportunityTypeTooltip}
            value={opportunityType}
            project={project}
            optionsArr={dropdowns.opportunity_types}
            onChange={onFieldChange("opportunity_type")}
            isDisabled={!(project || forceCreateNew)}
          />
        </>
      </EqualColumns>
    </TitledBox>
  );
};

export default ProposalProjectStatus;
