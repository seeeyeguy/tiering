/* eslint-disable camelcase */
import React from "react";
import { EqualColumns, TitledBox } from "@pmo-common/react-components";
import { Select } from "../../../components/StyledComponents";
import { makeSelectOptions } from "../../../utils/fieldHelpers";

const StatusSelect = ({ title, value, project, optionsArr, ...rest }) => {
  const invalid = project != null && value == null;

  return (
    <Select
      title={title}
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
  contractTypeOnChange,
  customer,
  customers,
  customerOnChange,
  dependency,
  dependencies,
  dependencyOnChange,
  mr,
  mrs,
  mrOnChange,
  schedule,
  schedules,
  scheduleOnChange,
  strategic,
  strategics,
  strategicOnChange,
  sub_k_sc,
  sub_k_scs,
  sub_k_scOnChange,
  technical,
  technicals,
  technicalOnChange,
  forceCreateNew,
}) => {
  return (
    <TitledBox title="Project Status">
      <EqualColumns>
        <>
          <StatusSelect
            title="Contract Type"
            value={contractType}
            project={project}
            optionsArr={contractTypes}
            onChange={contractTypeOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="Customer"
            value={customer}
            project={project}
            optionsArr={customers}
            onChange={customerOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="Schedule"
            value={schedule}
            project={project}
            optionsArr={schedules}
            onChange={scheduleOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
          <StatusSelect
            title="Technical"
            value={technical}
            project={project}
            optionsArr={technicals}
            onChange={technicalOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
        </>
        <>
          <StatusSelect
            title="Dependency"
            value={dependency}
            project={project}
            optionsArr={dependencies}
            onChange={dependencyOnChange}
            isdisabled={!(project || forceCreateNew)}
          />

          <StatusSelect
            title="Sub K/SC"
            value={sub_k_sc}
            project={project}
            optionsArr={sub_k_scs}
            onChange={sub_k_scOnChange}
            isdisabled={!(project || forceCreateNew)}
          />

          <StatusSelect
            title="MR"
            value={mr}
            project={project}
            optionsArr={mrs}
            onChange={mrOnChange}
            isdisabled={!(project || forceCreateNew)}
          />

          <StatusSelect
            title="Strategic"
            value={strategic}
            project={project}
            optionsArr={strategics}
            onChange={strategicOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
        </>
      </EqualColumns>
    </TitledBox>
  );
};

export default ProjectStatus;
