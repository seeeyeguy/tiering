import { createSlice } from "@reduxjs/toolkit";
import { PROJECT_TYPE } from "containers/score-calculator/calculator/CostFields";

/** @typedef {import("./types").CalculatorState} State */

/** @type {State} */
const defaultState = {
  id: null,
  project_id: null,
  version_id: null,
  annual_oi_annual_gross_margin_in_millions: null,
  annual_revenue_in_millions: null,
  business_unit: null,
  calculated_tier: null,
  capital_proposal: null,
  combined_score: null,
  comments: "",
  contract_number: null,
  contract_type: null,
  contract_value: null,
  contracts_manager: "Not Specified",
  contracts_manager_email: null,
  cost_score: null,
  customer: null,
  dependency: null,
  direct_sales: null,
  division: "Mission Solutions",
  end_date: null,
  final_tier: null,
  finance_manager: "Not Specified",
  finance_manager_email: null,
  impact: null,
  international_domestic_commercial: null,
  irad_current_fy_cost: null,
  irad_proposal: null,
  is_active: true,
  is_active_locked: false,
  l3harris_role: null,
  last_edited_at: Date.now().toLocaleString(),
  last_edited_by: "",
  mp: null,
  mr: null,
  oi_score: null,
  opportunity_id: null,
  opportunity_type: null,
  original_source: null,
  override_tier: null,
  pa_number: null,
  program_manager: "Not Specified",
  program_manager_email: null,
  program_type: null,
  proj_description: "",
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
};

/**
 * Merges default state for `calculatorSlice` with the provided initial state to create
 * a new state object.
 * @param init Intial calculator state data.
 */
export function createState(init = {}) {
  return { ...defaultState, ...init };
}

export const calculatorSlice = createSlice({
  name: "calcSlice",
  initialState: defaultState,
  reducers: {
    /**
     * Update a single state property.
     * @param slice The current calculator state.
     * @param action An action with paylaod specifying the state `key` to update and the
     * `value` to assing.
     */
    updateField: (slice, { payload: { key, value } }) => {
      slice[key] = value;
    },
    /**
     * Update a subset of or all state properties.
     * @param slice The current calcualtor state.
     * @param action An action with a payload carrying a partial state update.
     */
    updateFields: (slice, { payload }) => ({
      ...slice,
      ...payload,
    }),
  },
});

export const calculatorReducer = calculatorSlice.reducer;
export const { updateField, updateFields } = calculatorSlice.actions;
