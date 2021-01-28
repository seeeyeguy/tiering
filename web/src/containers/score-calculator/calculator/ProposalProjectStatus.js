/* eslint-disable camelcase */
import React from "react";
import { EqualColumns, TitledBox } from "@pmo-common/react-components";
import { Select, InfoField, InputField } from "../../../components/StyledComponents";
import * as TIP from "./ToolTipText";
import { makeSelectOptions } from "../../../utils/fieldHelpers";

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

const ProposalProjectStatus = ({
  project,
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
  teamingContent,
  teamingContents,
  teamingContentOnChange,
  internationalDomesticCommercial,
  internationalDomesticCommercials,
  internationalDomesticCommercialOnChange,
  soleSource,
  soleSources,
  soleSourceOnChange,
  l3HarrisRole,
  l3HarrisRoles,
  l3HarrisRoleOnChange,
  directSales,
  directSalesOnChange,
  iradProposal,
  iradProposalOnChange,
  capitalProposal,
  capitalProposalOnChange,
  forceCreateNew
}) => {
  return (
    <TitledBox title="Proposal Project Status">
      <EqualColumns>
        <>
          <StatusSelect
            title="Contract Type"
            hoverText={TIP.contractTypeToolTip}
            value={proposalContractType}
            project={project}
            optionsArr={proposalContractTypes}
            onChange={proposalContractTypeOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="Strategic Importance"
            hoverText={TIP.strategicToolTip}
            value={strategicImportance}
            project={project}
            optionsArr={strategicImportances}
            onChange={strategicImportanceOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="Program Type"
            hoverText={TIP.programTypeToolTip}
            value={programType}
            project={project}
            optionsArr={programTypes}
            onChange={programTypeOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="Solution Type"
            hoverText={TIP.solutionTypeToolTip}
            value={solutionType}
            project={project}
            optionsArr={solutionTypes}
            onChange={solutionTypeOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="L3Harris Sub K%"
            hoverText={TIP.teamingContentToolTip}
            value={teamingContent}
            project={project}
            optionsArr={teamingContents}
            onChange={teamingContentOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
        </>
        <>
          <StatusSelect
            title="International/Domestic & Commercial/Govt"
            hoverText={TIP.intDomComToolTip}
            value={internationalDomesticCommercial}
            project={project}
            optionsArr={internationalDomesticCommercials}
            onChange={internationalDomesticCommercialOnChange}
            isdisabled={!(project || forceCreateNew)}
          />                    
          <StatusSelect
            title="Sole Source"
            hoverText={TIP.soleSourceToolTip}
            value={soleSource}
            project={project}
            optionsArr={soleSources}
            onChange={soleSourceOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="L3Harris Role"
            hoverText={TIP.l3HarrisRoleToolTip}
            value={l3HarrisRole}
            project={project}
            optionsArr={l3HarrisRoles}
            onChange={l3HarrisRoleOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
           <InputField
                  title="DS/B&P"
                  className={
                    project &&
                      (!directSales|| Number.isNaN(parseFloat(directSales)))
                      ? "is-invalid"
                      : ""
                  }                  
                  type="number"
                  step="0.1"
                  value={directSales || ""}
                  onChange={directSalesOnChange}                 
                  disabled={!(project || forceCreateNew)}
          />
          <InputField
                  title="IRAD"
                  className={
                    project &&
                      (!iradProposal|| Number.isNaN(parseFloat(iradProposal)))
                      ? "is-invalid"
                      : ""
                  }
                  type="number"
                  step="0.1"
                  value={iradProposal || ""}
                  onChange={iradProposalOnChange}                  
                  disabled={!(project || forceCreateNew)}
          />
           <InputField
                  title="Capital"
                  className={
                    project &&
                      (!capitalProposal|| Number.isNaN(parseFloat(capitalProposal)))
                      ? "is-invalid"
                      : ""
                  }
                  type="number"
                  step="0.1"
                  value={capitalProposal || ""}
                  onChange={capitalProposalOnChange}                 
                  disabled={!(project || forceCreateNew)}
          />
        </>
              
      </EqualColumns>
    </TitledBox>
  );
};

export default ProposalProjectStatus;
