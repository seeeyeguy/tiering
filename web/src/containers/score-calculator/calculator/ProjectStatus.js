/* eslint-disable camelcase */
import React from "react";
import { TitledBox, Column, EqualColumns } from "@pmo-common/react-components";
import { Select } from "./StyledComponents";
import { makeSelectOptions } from "../../../utils/fieldHelpers";

const StatusSelect = ({ title, value, optionsArr, ...rest }) => {
  return (
    <Select
      title={title}
      isClearable={false}
      options={makeSelectOptions(optionsArr)}
      value={value ? { label: value, value } : null}
      {...rest}
    />
  );
};

const ProjectStatus = ({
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
        <Column>
          <StatusSelect
            title="Contract Type"
            value={contractType}
            optionsArr={contractTypes}
            onChange={contractTypeOnChange}
          />
          <StatusSelect
            title="Customer"
            value={customer}
            optionsArr={customers}
            onChange={customerOnChange}
          />
          <StatusSelect
            title="Dependency"
            value={dependency}
            optionsArr={dependencies}
            onChange={dependencyOnChange}
          />
          <StatusSelect
            title="MR"
            value={mr}
            optionsArr={mrs}
            onChange={mrOnChange}
          />
        </Column>
        <Column>
          <StatusSelect
            title="Schedule"
            value={schedule}
            optionsArr={schedules}
            onChange={scheduleOnChange}
          />
          <StatusSelect
            title="Strategic"
            value={strategic}
            optionsArr={strategics}
            onChange={strategicOnChange}
          />
          <StatusSelect
            title="Sub K/SC"
            value={sub_k_sc}
            optionsArr={sub_k_scs}
            onChange={sub_k_scOnChange}
          />
          <StatusSelect
            title="Technical"
            value={technical}
            optionsArr={technicals}
            onChange={technicalOnChange}
          />
        </Column>
      </EqualColumns>
    </TitledBox>
  );
};

export default ProjectStatus;
