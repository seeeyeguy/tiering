import React from "react";

import ProjectStatus from "./ProjectStatus";
import ProposalProjectStatus from "./ProposalProjectStatus";
import { PROJECT_TYPE } from "./CostFields";

const Questionnaire = ({
  project_type,
  project,
  projectName,
  sector,
  proposalContractType,
  proposalContractTypeOnChange,
  proposalContractTypes,
  strategicImportance,
  strategicImportanceOnChange,
  strategicImportances,
  programType,
  programTypeOnChange,
  programTypes,
  solutionType,
  solutionTypeOnChange,
  solutionTypes,
  soleSource,
  soleSourceOnChange,
  soleSources,
  l3HarrisRole,
  l3HarrisRoleOnChange,
  l3HarrisRoles,
  forceCreateNew,
  contractType,
  contractTypeOnChange,
  contractTypes,
  customer,
  customerOnChange,
  customers,
  dependency,
  dependencyOnChange,
  dependencies,
  mr,
  mrOnChange,
  mrs,
  schedule,
  scheduleOnChange,
  schedules,
  strategic,
  strategicOnChange,
  strategics,
  sub_k_sc,
  sub_k_scOnChange,
  sub_k_scs,
  technical,
  technicalOnChange,
  technicals,
  strategicBeachhead,
  strategicBeachheads,
  strategicBeachheadOnChange,
  opportunityType,
  opportunityTypes,
  opportunityTypeOnChange,
}) => {
  return (
    <div
      className="column"
      style={{ paddingLeft: 0, paddingTop: 0, paddingRight: 0 }}
    >
      {project_type === PROJECT_TYPE.PROPOSAL ? (
        <ProposalProjectStatus
          // Project Name - For purposes of validating dropdowns
          project={project}
          projectName={projectName}
          // Sector - For purposes of validating strategic importance field
          sector={sector}
          // Contract Type
          proposalContractType={proposalContractType}
          proposalContractTypes={proposalContractTypes}
          proposalContractTypeOnChange={proposalContractTypeOnChange}
          // Stategic Importance
          strategicImportance={strategicImportance}
          strategicImportances={strategicImportances}
          strategicImportanceOnChange={strategicImportanceOnChange}
          // Program Type
          programType={programType}
          programTypes={programTypes}
          programTypeOnChange={programTypeOnChange}
          // Solution Type
          solutionType={solutionType}
          solutionTypes={solutionTypes}
          solutionTypeOnChange={solutionTypeOnChange}
          forceCreateNew={forceCreateNew}
          // Sole Source
          soleSource={soleSource}
          soleSources={soleSources}
          soleSourceOnChange={soleSourceOnChange}
          // L3Harris Role
          l3HarrisRole={l3HarrisRole}
          l3HarrisRoles={l3HarrisRoles}
          l3HarrisRoleOnChange={l3HarrisRoleOnChange}
          // Strategic Beachhead
          strategicBeachhead={strategicBeachhead}
          strategicBeachheads={strategicBeachheads}
          strategicBeachheadOnChange={strategicBeachheadOnChange}
          // Opportunity Type
          opportunityType={opportunityType}
          opportunityTypes={opportunityTypes}
          opportunityTypeOnChange={opportunityTypeOnChange}
        />
      ) : (
        <ProjectStatus
          // Project Name - For purposes of validating dropdowns
          project={project}
          // Contract Type
          contractType={contractType}
          contractTypes={contractTypes}
          contractTypeOnChange={contractTypeOnChange}
          // Customer
          customer={customer}
          customers={customers}
          customerOnChange={customerOnChange}
          // Dependency
          dependency={dependency}
          dependencies={dependencies}
          dependencyOnChange={dependencyOnChange}
          // MR
          mr={mr}
          mrs={mrs}
          mrOnChange={mrOnChange}
          // Schedule
          schedule={schedule}
          schedules={schedules}
          scheduleOnChange={scheduleOnChange}
          // Strategic
          strategic={strategic}
          strategics={strategics}
          strategicOnChange={strategicOnChange}
          // Sub K/SC
          sub_k_sc={sub_k_sc}
          sub_k_scs={sub_k_scs}
          sub_k_scOnChange={sub_k_scOnChange}
          // Technical
          technical={technical}
          technicals={technicals}
          technicalOnChange={technicalOnChange}
          forceCreateNew={forceCreateNew}
        />
      )}
    </div>
  );
};

export default Questionnaire;
