import { first } from "utils/arrays";
import { parseFloatField } from "utils/fieldHelpers";
import { PROJECT_TYPE } from "containers/score-calculator/calculator/CostFields";

const requiredProgramKeys = [
  "proj_description",
  "sector",
  "segment",
  "project_type",
  "division",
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
