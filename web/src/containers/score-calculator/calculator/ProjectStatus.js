/* eslint-disable camelcase */
import React from "react";
import { EqualColumns, TitledBox } from "@pmo-common/react-components";
import { useLoadProjectDropdownsQuery } from "services/api";
import { InfoField } from "components/StyledComponents";
import * as TIP from "containers/score-calculator/calculator/ToolTipText";
import { makeSelectOptions } from "utils/fieldHelpers";
import { defaultProjectDropdowns } from "containers/score-calculator/calculator/hooks/useDropdowns";

const StatusSelect = ({
  title,
  hoverText,
  value,
  className,
  project,
  optionsArr,
  ...rest
}) => {
  return (
    <InfoField
      title={title}
      hoverText={hoverText}
      isSelect
      className={className}
      isClearable={false}
      options={makeSelectOptions(optionsArr)}
      value={value ? { label: value, value } : null}
      {...rest}
    />
  );
};

const ProjectStatus = ({
  project,
  contractType,
  customer,
  dependency,
  mr,
  schedule,
  strategic,
  sub_k_sc,
  technical,
  forceCreateNew,
  onFieldChange,
}) => {
  const { dropdowns } = useLoadProjectDropdownsQuery(undefined, {
    selectFromResult: ({ data }) => ({
      dropdowns: data ?? defaultProjectDropdowns,
    }),
  });
  return (
    <TitledBox title="Project Status">
      <EqualColumns>
        <>
          <StatusSelect
            id="projectstatus_contract_type"
            title="Contract Type"
            hoverText={TIP.contractTypeToolTip}
            value={contractType}
            className={!contractType ? "is-invalid" : ""}
            project={project}
            optionsArr={dropdowns.contract_types}
            onChange={onFieldChange("contract_type")}
            isdisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            id="projectstatus_customer"
            title="Customer"
            hoverText={TIP.customerToolTip}
            value={customer}
            className={!customer ? "is-invalid" : ""}
            project={project}
            optionsArr={dropdowns.customers}
            onChange={onFieldChange("customer")}
            isdisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            id="projectstatus_schedule"
            title="Schedule"
            hoverText={TIP.scheduleToolTip}
            value={schedule}
            className={!schedule ? "is-invalid" : ""}
            project={project}
            optionsArr={dropdowns.schedules}
            onChange={onFieldChange("schedule")}
            isdisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            id="projectstatus_technical"
            title="Technical"
            hoverText={TIP.technicalToolTip}
            value={technical}
            className={!technical ? "is-invalid" : ""}
            project={project}
            optionsArr={dropdowns.technicals}
            onChange={onFieldChange("technical")}
            isdisabled={!(project || forceCreateNew)}
          />
        </>
        <>
          <StatusSelect
            id="projectstatus_dependency"
            title="Dependency"
            hoverText={TIP.dependencyToolTip}
            value={dependency}
            className={!dependency ? "is-invalid" : ""}
            project={project}
            optionsArr={dropdowns.dependencies}
            onChange={onFieldChange("dependency")}
            isdisabled={!(project || forceCreateNew)}
          />

          <StatusSelect
            id="projectstatus_sub_k_sc"
            title="Sub K/SC"
            hoverText={TIP.subKSCToolTip}
            value={sub_k_sc}
            className={!sub_k_sc ? "is-invalid" : ""}
            project={project}
            optionsArr={dropdowns.subkscs}
            onChange={onFieldChange("sub_k_sc")}
            isdisabled={!(project || forceCreateNew)}
          />

          <StatusSelect
            id="projectstatus_mr"
            title="MR"
            hoverText={TIP.mrToolTip}
            value={mr}
            className={!mr ? "is-invalid" : ""}
            project={project}
            optionsArr={dropdowns.mrs}
            onChange={onFieldChange("mr")}
            isdisabled={!(project || forceCreateNew)}
          />

          <StatusSelect
            id="projectstatus_strategic"
            title="Strategic"
            inputId="strategic"
            hoverText={TIP.strategicToolTip}
            value={strategic}
            className={!strategic ? "is-invalid" : ""}
            project={project}
            optionsArr={dropdowns.strategics}
            onChange={onFieldChange("strategic")}
            isdisabled={!(project || forceCreateNew)}
          />
        </>
      </EqualColumns>
    </TitledBox>
  );
};

export default ProjectStatus;
