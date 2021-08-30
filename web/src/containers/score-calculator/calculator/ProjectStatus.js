/* eslint-disable camelcase */
import React from "react";
import { EqualColumns, TitledBox } from "@pmo-common/react-components";
// TODO: Select unused. Leaving for compatibility but should be removed.
// eslint-disable-next-line no-unused-vars
import { Select, InfoField } from "../../../components/StyledComponents";
import * as TIP from "./ToolTipText";
import { makeSelectOptions } from "../../../utils/fieldHelpers";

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
  contractTypes,
  customer,
  customers,
  dependency,
  dependencies,
  mr,
  mrs,
  schedule,
  schedules,
  strategic,
  strategics,
  sub_k_sc,
  sub_k_scs,
  technical,
  technicals,
  forceCreateNew,
  onFieldChange
}) => {
  return (
    <TitledBox title="Project Status">
      <EqualColumns>
        <>
          <StatusSelect
            title="Contract Type"
            hoverText={TIP.contractTypeToolTip}
            value={contractType}
            project={project}
            optionsArr={contractTypes}
            onChange={onFieldChange("contract_type")}
            isdisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="Customer"
            hoverText={TIP.customerToolTip}
            value={customer}
            project={project}
            optionsArr={customers}
            onChange={onFieldChange("customer")}
            isdisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="Schedule"
            hoverText={TIP.scheduleToolTip}
            value={schedule}
            project={project}
            optionsArr={schedules}
            onChange={onFieldChange("schedule")}
            isdisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="Technical"
            hoverText={TIP.technicalToolTip}
            value={technical}
            project={project}
            optionsArr={technicals}
            onChange={onFieldChange("technical")}
            isdisabled={!(project || forceCreateNew)}
          />
        </>
        <>
          <StatusSelect
            title="Dependency"
            hoverText={TIP.dependencyToolTip}
            value={dependency}
            project={project}
            optionsArr={dependencies}
            onChange={onFieldChange("dependency")}
            isdisabled={!(project || forceCreateNew)}
          />

          <StatusSelect
            title="Sub K/SC"
            hoverText={TIP.subKSCToolTip}
            value={sub_k_sc}
            project={project}
            optionsArr={sub_k_scs}
            onChange={onFieldChange("sub_k_sc")}
            isdisabled={!(project || forceCreateNew)}
          />

          <StatusSelect
            title="MR"
            hoverText={TIP.mrToolTip}
            value={mr}
            project={project}
            optionsArr={mrs}
            onChange={onFieldChange("mr")}
            isdisabled={!(project || forceCreateNew)}
          />

          <StatusSelect
            title="Strategic"
            inputId="strategic"
            hoverText={TIP.strategicToolTip}
            value={strategic}
            project={project}
            optionsArr={strategics}
            onChange={onFieldChange("strategic")}
            isdisabled={!(project || forceCreateNew)}
          />
        </>
      </EqualColumns>
    </TitledBox>
  );
};

export default ProjectStatus;
