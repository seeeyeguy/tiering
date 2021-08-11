import { PROJECT_TYPE } from "containers/score-calculator/calculator/CostFields";

export function filterState(keyList = []) {
  return state =>
    keyList.reduce((acc, key) => {
      const value = state[key];
      if (value !== undefined) {
        acc[key] = value;
      }
      return acc;
    }, {});
}

/**
 * @template T
 * @param {T} tag
 * @param {(number|string)=} id
 */
export const provideTags = (tag, id) => {
  return id ? [{ id, type: tag }, tag] : [tag];
};

/**
 * Create an empty tiering object.
 *
 * If no `id` is provided, it is set to `null`.
 *
 * @param {Partial<import("./types").Tiering>} partial A partial tiering object.
 */
export function createTiering(partial = {}) {
  return {
    combined_score: null,
    final_tier: null,
    impact: null,
    risk: null,
    tier: null,
    ...partial,
  };
}

/**
 * Create an empty project object.
 *
 * @param {Partial<import("./types").Project>=} partial A partial project object.
 */
export function createProject(partial = {}) {
  return {
    annual_oi_annual_gross_margin_in_millions: null,
    annual_revenue_in_millions: null,
    business_unit: null,
    calculated_tier: null,
    capital_proposal: null,
    combined_score: null,
    comments: null,
    contract_number: null,
    contract_type: null,
    contract_value: null,
    contracts_manager: null,
    contracts_manager_email: null,
    cost_score: null,
    customer: null,
    dependency: null,
    direct_sales: null,
    division: null,
    end_date: null,
    final_tier: null,
    finance_manager: null,
    finance_manager_email: null,
    impact: null,
    international_domestic_commercial: null,
    irad_current_fy_cost: null,
    irad_proposal: null,
    is_active: false,
    is_active_locked: false,
    l3harris_role: null,
    last_edited_at: new Date(),
    last_edited_by: "",
    mp: null,
    mr: null,
    oi_score: null,
    opportunity_id: null,
    opportunity_type: null,
    original_source: null,
    override_tier: null,
    pa_number: null,
    program_manager_email: null,
    program_manager: null,
    program_type: null,
    proj_description: null,
    project_type: PROJECT_TYPE.PROGRAM,
    proposal_contract_type: null,
    proposed_tier_justification: null,
    proposed_tier: null,
    rev_score: null,
    risk: null,
    schedule: null,
    sector: "Electronic Warfare",
    segment: "SAS",
    sole_source: null,
    solution_type: null,
    start_date: null,
    strategic_beachhead: null,
    strategic_importance: null,
    strategic: null,
    sub_k_sc: null,
    teaming_content: null,
    technical: null,
    ...partial,
  };
}
