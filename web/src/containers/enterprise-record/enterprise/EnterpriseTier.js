import React from "react";

import { TitledBox } from "@pmo-common/react-components";

import { Select, CurrencyField } from "components/StyledComponents";
import { makeSelectOptions } from "utils/fieldHelpers";
import DropdownOptions from "containers/score-calculator/calculator/resources/dropdowns.json";

const EnterpriseTier = ({
  etrTier,
  etrTotalContractValue,
  etrIsActive,
  userIsAdmin,
  onEtrFieldChange,
  disableETRContractValue,
}) => {
  return (
    <TitledBox title="Enterprise Tier">
      <Select
        id="enterprise_tier"
        title=" "
        options={makeSelectOptions(DropdownOptions.tiers)}
        placeholder={
          userIsAdmin
            ? "Select Enterprise Tier"
            : "You are not authorized to Select an Enterprise Tier"
        }
        value={etrTier ? { label: etrTier, value: etrTier } : null}
        className={etrTier ? "" : "is-invalid"}
        onChange={onEtrFieldChange("etr_tier")}
        isDisabled={!userIsAdmin || !etrIsActive}
      />
      <CurrencyField
        id="enterpriseinfo_total_contract_value"
        title="Total Contract Value"
        value={etrTotalContractValue}
        onValueChange={onEtrFieldChange("etr_total_contract_value")}
        disabled={!userIsAdmin || !etrIsActive || disableETRContractValue}
      />
    </TitledBox>
  );
};

export default EnterpriseTier;
