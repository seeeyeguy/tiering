import React, { useState, useEffect } from "react";

import { TitledBox } from "@pmo-common/react-components";

import { Select } from "../../../components/StyledComponents";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import DropdownOptions from "./resources/dropdowns.json";

import { GetIsAdmin } from "../../api";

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
  proposedTierJustification,
  overrideTier,
  onFieldChange,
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
      <div data-testid="override_proposed_tier">
        <Select
          id="override_proposed_tier"
          title="Proposed Tier"
          options={makeSelectOptions(DropdownOptions.tiers)}
          value={proposedTier ? { label: proposedTier, value: proposedTier } : null}
          onChange={onFieldChange("proposed_tier")}
        />
      </div>

      <div data-testid="override_justification">
        <Select
          id="override_justification"
          title="Reason for Tiering Proposal"
          creatable={true}
          className={` ${
            proposedTier && !proposedTierJustification ? "is-invalid" : null
          }`}
          value={proposedTierJustification ? justificationOpt : null}
          onChange={onFieldChange("proposed_tier_justification")}
          options={justificationOptions}
          isDisabled={!proposedTier}
          placeholder={
            proposedTier
              ? "Select or enter justification..."
              : "Unnessary without proposal"
          }
        />
      </div>

      {userIsAdmin ? (
        <Select
          id="override_tier"
          title="Tier Override (Leadership Only)"
          options={makeSelectOptions(DropdownOptions.tiers)}
          placeholder={
            userIsAdmin
              ? "Authorized, Select Override..."
              : "You are not authorized to Override"
          }
          value={overrideTier ? { label: overrideTier, value: overrideTier } : null}
          onChange={onFieldChange("override_tier")}
          disabled={!userIsAdmin}
        />
      ) : (
        <></>
      )}
    </TitledBox>
  );
};

export default Overrides;
