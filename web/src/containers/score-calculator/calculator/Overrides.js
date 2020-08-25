import React, { useState, useEffect } from "react";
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

import { Select } from "../../../components/StyledComponents";
import Button from "../../../components/Button";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import DropdownOptions from "./resources/dropdowns.json";
import * as API from "./api";
import { GetIsAdmin } from "../../api";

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
  const [userIsAdmin, setUserIsAdmin] = useState(false);

  const justificationOpt = {
    label: proposedTierJustification,
    value: proposedTierJustification,
  };

  const justificationOptions = addIfNotIncluded(
    makeSelectOptions(DropdownOptions.overrideReasons),
    justificationOpt
  );

  useEffect(() => {
    GetIsAdmin().then(resp => {
      console.log("--- GET IS ADMIN ---");
      console.log(resp);
      setUserIsAdmin(resp.is_admin);
    });
  }, []);

  return (
    <TitledBox title="Calculation Override">
      <Select
        title="Proposed Tier"
        options={makeSelectOptions(DropdownOptions.tiers)}
        value={
          proposedTier ? { label: proposedTier, value: proposedTier } : null
        }
        onChange={proposedTierOnChange}
      />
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

      {userIsAdmin ? (
        <Select
          title="Tier Override (Leadership Only)"
          options={makeSelectOptions(DropdownOptions.tiers)}
          placeholder={
            userIsAdmin
              ? "Authorized, Select Override..."
              : "You are not authorized to Override"
          }
          value={
            overrideTier ? { label: overrideTier, value: overrideTier } : null
          }
          onChange={overrideTierOnChange}
          disabled={!userIsAdmin}
        />
      ) : (
        <></>
      )}
    </TitledBox>
  );
};

export default Overrides;
