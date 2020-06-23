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
            isDisabled={!project}
          />
          <StatusSelect
            title="Customer"
            value={customer}
            project={project}
            optionsArr={customers}
            onChange={customerOnChange}
            isDisabled={!project}
          />
          <StatusSelect
            title="Schedule"
            value={schedule}
            project={project}
            optionsArr={schedules}
            onChange={scheduleOnChange}
            isDisabled={!project}
          />
          <StatusSelect
            title="Technical"
            value={technical}
            project={project}
            optionsArr={technicals}
            onChange={technicalOnChange}
            isDisabled={!project}
          />
        </>
        <>
          <StatusSelect
            title="Dependency"
            value={dependency}
            project={project}
            optionsArr={dependencies}
            onChange={dependencyOnChange}
            isDisabled={!project}
          />

          <StatusSelect
            title="Sub K/SC"
            value={sub_k_sc}
            project={project}
            optionsArr={sub_k_scs}
            onChange={sub_k_scOnChange}
            isDisabled={!project}
          />

          <StatusSelect
            title="MR"
            value={mr}
            project={project}
            optionsArr={mrs}
            onChange={mrOnChange}
            isDisabled={!project}
          />

          <StatusSelect
            title="Strategic"
            value={strategic}
            project={project}
            optionsArr={strategics}
            onChange={strategicOnChange}
            isDisabled={!project}
          />
        </>
      </EqualColumns>
    </TitledBox>
  );
};

export default ProjectStatus;
