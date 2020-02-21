import React, { useState } from "react";
import styled from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes, faCheck } from "@fortawesome/free-solid-svg-icons";

import {
  EqualColumns,
  Columns,
  InputField,
  TextAreaField,
  TitledBox,
} from "@pmo-common/react-components";

import { Select } from "./StyledComponents";
import Button from "../../../components/Button";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import DropdownOptions from "./resources/dropdowns.json";
import * as API from "./api";

const PasswordWrapper = styled.div`
  position: relative;
`;

const PasswordStatus = styled.span`
  color: var(--color-vibrant-red);
  position: absolute;
  right: 2em;
  top: 2.5em;
  width: 0;
`;

const PasswordInput = ({ passwordValid, setPasswordValid }) => {
  const ico =
    passwordValid === null ? (
      ""
    ) : passwordValid ? (
      <FontAwesomeIcon
        icon={faCheck}
        style={{ color: "var(--color-success)" }}
      />
    ) : (
      <FontAwesomeIcon icon={faTimes} />
    );

  return (
    <PasswordWrapper>
      <InputField
        title="Tiering Override Password"
        type="password"
        onChange={e => {
          e.target.value != ""
            ? API.validateOverride(e.target.value).then(resp =>
                setPasswordValid(resp)
              )
            : setPasswordValid(null);
        }}
      />
      <PasswordStatus>{ico}</PasswordStatus>
    </PasswordWrapper>
  );
};

const addIfNotIncluded = (options, newOption) => {
  let found = false;

  if (newOption.label && newOption.value) {
    for (const option of options) {
      if (option.label === newOption.label && option.value === newOption.value)
        found = true;
    }

    if (!found) {
      options = [newOption, ...options];
    }
  }

  return options;
};

const Overrides = ({
  proposedTier,
  proposedTierOnChange,
  proposedTierJustification,
  proposedTierJustificationOnChange,
  overrideTier,
  overrideTierOnChange,
}) => {
  const [passwordValid, setPasswordValid] = useState(null);
  const justificationOpt = {
    label: proposedTierJustification,
    value: proposedTierJustification,
  };

  const justificationOptions = addIfNotIncluded(
    makeSelectOptions(DropdownOptions.overrideReasons),
    justificationOpt
  );

  return (
    <TitledBox title="Calculation Override">
      <EqualColumns>
        <>
          <Select
            title="Proposed Tier"
            options={makeSelectOptions(DropdownOptions.tiers)}
            value={
              proposedTier ? { label: proposedTier, value: proposedTier } : null
            }
            onChange={proposedTierOnChange}
          />
          <div style={{ maxWidth: "100%" }}>
            <Select
              title="Reason for Tiering Proposal"
              creatable={true}
              className={` ${
                proposedTier && !proposedTierJustification ? "is-invalid" : null
              }`}
              value={proposedTierJustification ? justificationOpt : null}
              onChange={proposedTierJustificationOnChange}
              options={justificationOptions}
              isDisabled={!proposedTier}
              placeholder={
                proposedTier
                  ? "Select or enter justification..."
                  : "Unnessary without proposal"
              }
            />
          </div>
        </>
        <>
          <PasswordInput
            passwordValid={passwordValid}
            setPasswordValid={setPasswordValid}
          />
          <Select
            title="Tier Override (Leadership Only)"
            options={makeSelectOptions(DropdownOptions.tiers)}
            placeholder={
              passwordValid
                ? "Authenticated, Select Override..."
                : "Enter the password to enable override"
            }
            value={
              overrideTier ? { label: overrideTier, value: overrideTier } : null
            }
            onChange={overrideTierOnChange}
            isDisabled={!passwordValid}
          />
        </>
      </EqualColumns>
    </TitledBox>
  );
};

export default Overrides;
