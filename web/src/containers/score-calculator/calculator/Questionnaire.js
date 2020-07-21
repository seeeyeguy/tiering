import React from "react";

import ProjectStatus from "./ProjectStatus";
import ProposalProjectStatus from "./ProposalProjectStatus";
import { PROJECT_TYPE } from "./CostFields";

const Questionnaire = ({
  project_type,
  project,
  holder1,
  holder1OnChange,
  holder1s,
  holder2,
  holder2OnChange,
  holder2s,
  holder3,
  holder3OnChange,
  holder3s,
  holder4,
  holder4OnChange,
  holder4s,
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
}) => {
     return(
       <div className="column">
       {project_type === PROJECT_TYPE.PROPOSAL ? (
          <ProposalProjectStatus
             // Project Name - For purposes of validating dropdowns
             project={project}
             // Holder 1
             holder1={holder1}
             holder1s={holder1s}
             holder1OnChange={holder1OnChange}
             // Holder 2
             holder2={holder2}
             holder2s={holder2s}
             holder2OnChange={holder2OnChange}
             // Holder 3
             holder3={holder3}
             holder3s={holder3s}
             holder3OnChange={holder3OnChange}
             // Holder 4
             holder4={holder4}
             holder4s={holder4s}
             holder4OnChange={holder4OnChange}
             forceCreateNew={forceCreateNew}
           />
        ) : (
          <ProjectStatus
             //Project Name - For purposes of validating dropdowns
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
