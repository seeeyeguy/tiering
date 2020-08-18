/* eslint-disable camelcase */
import React from "react";
import { EqualColumns, TitledBox } from "@pmo-common/react-components";
import { Select } from "../../../components/StyledComponents";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import ProposalDropdownOptions from "./resources/proposaldropdowns.json";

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

const ProposalProjectStatus = ({
  project,
  holder1,
  holder1s,
  holder1OnChange,
  holder2,
  holder2s,
  holder2OnChange,
  holder3,
  holder3s,
  holder3OnChange,
  holder4,
  holder4s,
  holder4OnChange,
  forceCreateNew,
}) => {
  return (
    <TitledBox title="Proposal Project Status">
      <EqualColumns>
        <>
          <Select
            isClearable={false}
            title="Holder 1"
            options={makeSelectOptions(ProposalDropdownOptions.holder1)}
            value={
              holder1
                ? {
                    label: holder1,
                    value: holder1,
                  }
                : {
                    label: "dog",
                    value: "dog",
                  }
            }
            onChange={holder1OnChange}
            isdisabled={!(project || forceCreateNew)}
          />
          <Select
            isClearable={false}
            title="Holder 2"
            options={makeSelectOptions(ProposalDropdownOptions.holder2)}
            value={
              holder2
                ? {
                    label: holder2,
                    value: holder2,
                  }
                : {
                    label: "PS4",
                    value: "PS4",
                  }
            }
            onChange={holder2OnChange}
            isdisabled={!(project || forceCreateNew)}
          />
        </>
        <>
          <Select
            isClearable={false}
            title="Holder 3"
            options={makeSelectOptions(ProposalDropdownOptions.holder3)}
            value={
              holder3
                ? {
                    label: holder3,
                    value: holder3,
                  }
                : {
                    label: "soup",
                    value: "soup",
                  }
            }
            onChange={holder3OnChange}
            isdisabled={!(project || forceCreateNew)}
          />
          <Select
            isClearable={false}
            title="Holder 4"
            options={makeSelectOptions(ProposalDropdownOptions.holder4)}
            value={
              holder4
                ? {
                    label: holder4,
                    value: holder4,
                  }
                : {
                    label: "car",
                    value: "car",
                  }
            }
            onChange={holder4OnChange}
            isdisabled={!(project || forceCreateNew)}
          />
        </>
      </EqualColumns>
    </TitledBox>
  );
};

export default ProposalProjectStatus;
