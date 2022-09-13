/* eslint-disable camelcase */
import React from "react";
import { EqualColumns, TitledBox } from "@pmo-common/react-components";
import { useLoadProjectDropdownsQuery } from "services/api";
import { InfoField } from "../../../components/StyledComponents";
import * as TIP from "./ToolTipText";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import { defaultProjectDropdowns } from "./hooks/useDropdowns";

export const CONTRACT_TYPE = {
  "1 - T&M": ["T&M", "T&MH", "T&MM", "TM"],
  "4 - CPFF": ["CP", "CP Other", "CPFF"],
  "6 - CPIF/CPAF": ["CPAF", "CPIF"],
  "9 - Fixed Price (or IRAD)": ["FFP", "FPAF", "FPI", "FPIF", "FPLOE", "PROGM"],
};

const StatusSelect = ({ title, hoverText, value, project, optionsArr, ...rest }) => {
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
