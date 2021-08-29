import { first } from "utils/arrays";
import { isNonNil } from "utils/fieldHelpers";
import { PROJECT_TYPE } from "../CostFields";

const requiredIradPrgmKeys = [
  "proj_description",
  "sector",
  "segment",
  "project_type",
  "division",
  "contract_type",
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

const isBlank = value => value === "";
const isEmpty = value => isBlank(value) || !isNonNil(value);

/**
 * Validate project has all required properties for it's project type.
 * @param state Calculator state object.
 */
export const validateRequiredProperties = state => {
  const keys =
    state.project_type === PROJECT_TYPE.PROPOSAL
      ? requiredProposalKeys
      : requiredIradPrgmKeys;
  const missingField = first(keys, key => !state[key]);
  if (missingField) {
    return { valid: false, message: `Required field, ${missingField}, is null/falsey` };
  }
  return { valid: true, message: "ok" };
};

/**
 * Verify revenue field(s) are present and valid in `state`.
 *
 * @remarks
 * This function does not attempt to coerce fields to type `number`.
 *
 * @param state Calculator state object.
 */
export const validateRevenue = state => {
  const {
    annual_oi_annual_gross_margin_in_millions: oi,
    annual_revenue_in_millions: rev,
  } = state;
  if (isEmpty(oi) || isEmpty(rev)) {
    return { valid: false, message: "Missing revenue field(s)." };
  }
  const revIsNaN = Number.isNaN(rev);
  const oiIsNaN = Number.isNaN(oi);

  if (revIsNaN || oiIsNaN) {
    return { valid: false, message: "Invalid revenue value(s)." };
  }
  return { valid: true, message: "ok" };
};

/**
 * Verify cost field(s) are present and valid in `state`.
 *
 * @remarks
 * This function does not attempt to coerce fields to type `number`.
 *
 * @param state Calculator state object.
 */
export const validateCost = state => {
  const { irad_current_fy_cost } = state;

  if (!isNonNil(irad_current_fy_cost)) {
    return { valid: false, message: "Missing cost field(s)." };
  }

  if (Number.isNaN(irad_current_fy_cost)) {
    return { valid: false, message: "Invalid cost field(s)." };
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
    return { valid: true, message: "ok" };
  }
  if (project_type === PROJECT_TYPE.PROGRAM) {
    return validateRevenue(state);
  }
  return validateCost(state);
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
