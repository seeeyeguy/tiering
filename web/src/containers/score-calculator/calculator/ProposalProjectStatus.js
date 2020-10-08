/* eslint-disable camelcase */
import React from "react";
import { EqualColumns, TitledBox } from "@pmo-common/react-components";
import { Select, InfoField } from "../../../components/StyledComponents";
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
  totalDiscretionaryInvestment,
  totalDiscretionaryInvestments,
  totalDiscretionaryInvestmentOnChange,
  soleSource,
  soleSources,
  soleSourceOnChange,
  primeVsSub,
  primeVsSubs,
  primeVsSubOnChange,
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
            hoverText={TIP.strategicImpToolTip}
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
            title="Teaming Content"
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
            title="International/Domestic/Commercial"
            hoverText={TIP.intDomComToolTip}
            value={internationalDomesticCommercial}
            project={project}
            optionsArr={internationalDomesticCommercials}
            onChange={internationalDomesticCommercialOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="Total Discretionary Investment"
            hoverText={TIP.totalDiscInvToolTip}
            value={totalDiscretionaryInvestment}
            project={project}
            optionsArr={totalDiscretionaryInvestments}
            onChange={totalDiscretionaryInvestmentOnChange}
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
            title="Prime vs Sub"
            hoverText={TIP.primeSubToolTip}
            value={primeVsSub}
            project={project}
            optionsArr={primeVsSubs}
            onChange={primeVsSubOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
        </>
      </EqualColumns>
    </TitledBox>
  );
};

export default ProposalProjectStatus;
