import { first } from "utils/arrays";
import { parseFloatField } from "utils/fieldHelpers";
import { PROJECT_TYPE } from "containers/score-calculator/calculator/CostFields";

const requiredProgramKeys = [
  "proj_description",
  "sector",
  "segment",
  "project_type",
  "division",
  "customer",
  "dependency",
  "mr",
  "schedule",
  "strategic",
  "sub_k_sc",
  "technical",
  "last_edited_by",
];

const requiredProposalKeys = [
  "opportunity_id",
  "sector",
  "segment",
  "project_type",
  "division",
  "proposal_contract_type",
  "strategic_importance",
  "program_type",
  "solution_type",
  "sole_source",
  "l3harris_role",
  "last_edited_by",
  "annual_revenue_in_millions",
  "strategic_beachhead",
  "opportunity_type",
];

/**
 * Validate project has all required properties for it's project type.
 * @param state Calculator state object.
 */
export const validateRequiredProperties = state => {
  const keys =
    state.project_type === PROJECT_TYPE.PROPOSAL
      ? requiredProposalKeys
      : requiredProgramKeys;
  const missingField = first(keys, key => !state[key]);
  if (missingField) {
    return { valid: false, message: `Required field, ${missingField}, is null/falsey` };
  }
  return { valid: true, message: "ok" };
};

export const validateProposalValue = state => {
  const { annual_revenue_in_millions: rev } = state;

  if (parseFloatField(rev) === null) {
    return { valid: false, message: "Invalid proposal value." };
  }

  return { valid: true, message: "ok" };
};

/**
 * Verify revenue field(s) are present and valid in `state`.
 *
 * @param state Calculator state object.
 */
export const validateRevenue = state => {
  const {
    annual_oi_annual_gross_margin_in_millions: oi,
    annual_revenue_in_millions: rev,
  } = state;

  if (parseFloatField(oi) === null || parseFloatField(rev) === null) {
    return { valid: false, message: "Invalid revenue value(s)." };
  }

  return { valid: true, message: "ok" };
};

/**
 * Verify cost/revenue field(s) are present and valid in `state`.
 *
 * @remarks
 * This function does not attempt to coerce fields to type `number`.
 *
 * @param state Calcualtor state object.
 */
export const validateCostRevenue = state => {
  const { project_type } = state;

  if (project_type === PROJECT_TYPE.PROPOSAL) {
    return validateProposalValue(state);
  }

  return validateRevenue(state);
};

/**
 * Verify justification is provided for proposed tiers.
 *
 * @param state Calculator state object
 */
export const validateOverride = state => {
  if (state?.proposed_tier && !state?.proposed_tier_justification) {
    return { valid: false, message: "Tier proposed without justification." };
  }
  return { valid: true, message: "ok" };
};
