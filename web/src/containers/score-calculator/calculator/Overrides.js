import React, { useState, useEffect } from "react";

import { TitledBox } from "@pmo-common/react-components";

import { Select } from "components/StyledComponents";
import Button, { BUTTON_STATE } from "components/Button";
import { makeSelectOptions } from "utils/fieldHelpers";
import DropdownOptions from "containers/score-calculator/calculator/resources/dropdowns.json";
import { saveOverrideTier } from "containers/score-calculator/calculator/api";

import { GetIsAdmin } from "containers/api";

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

const sleep = (ms = 3000) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

const Overrides = ({
  proposedTier,
  proposedTierJustification,
  overrideTier,
  finalTier,
  projectId,
  onFieldChange,
}) => {
  const [userIsAdmin, setUserIsAdmin] = useState(false);
  const [saveBtnStatus, setSaveBtnStatus] = useState(BUTTON_STATE.STANDBY);

  const justificationOpt = {
    label: proposedTierJustification,
    value: proposedTierJustification,
  };

  const justificationOptions = addIfNotIncluded(
    makeSelectOptions(DropdownOptions.overrideReasons),
    justificationOpt
  );

  const isOverrideSaveDisabled = () => {
    // Project needs to exist before override can be saved.
    if (!projectId) {
      console.log(`Disabling override save, project not set!`);
      return true;
    }

    // If proposed tier is provided, ensure a justification is provided as well.
    if (proposedTier && !proposedTierJustification) {
      console.log(`Disabling override save, tier proposed without justification.`);
      return true;
    }

    // User needs to be an admin to save override tiers only.
    if (!userIsAdmin) {
      console.log(`Disabling override save, user not an admin.`);
      return true;
    }
    return false;
  };

  const saveOverride = async () => {
    setSaveBtnStatus(BUTTON_STATE.PROCESSING);
    try {
      const payload = {
        proposedTier: proposedTier,
        proposedTierJustification: proposedTierJustification,
        overrideTier: overrideTier,
        finalTier: finalTier,
        projectId: projectId,
      };
      await saveOverrideTier(payload).then(data => {
        if (data) {
          setSaveBtnStatus(BUTTON_STATE.SAVED);
        }
      });
    } catch (err) {
      console.log(`Error occurred when saving Tiering Override: ${err}`);
      setSaveBtnStatus(BUTTON_STATE.PROCESS_FAILED);
    } finally {
      await sleep(1500);
      setSaveBtnStatus(BUTTON_STATE.STANDBY);
    }
  };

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
        <>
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
          {/* 
            This button is being removed due to obsolete functionality,
            overwritten by PMO-1689. This button and its functionality should be
            properly removed in another story.
           <Button
            id="calculator_save_button"
            style={{ fontSize: "1.3em" }}
            color="is-warning"
            disabled={isOverrideSaveDisabled()}
            onClick={saveOverride}
            status={saveBtnStatus}
          >
            Save Override/Proposed Tier Only
          </Button> 
          */}
        </>
      ) : (
        <></>
      )}
    </TitledBox>
  );
};

export default Overrides;
