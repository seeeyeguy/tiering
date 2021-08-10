// Matchers use Immer internally so its okay to write "mutate" state within them.
/* eslint-disable no-param-reassign */
import { createSlice } from "@reduxjs/toolkit";
import { projectApi } from "services/project";
import { tieringApi } from "services/tiering";
import { miscApi } from "services/misc";

/**
 * @type {() => Omit<import("services/types").Project, "id" | "project_id"> & {ui: import("./types").UIState}}
 */
const getInitialState = () => ({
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
  last_edited_at: null,
  last_edited_by: null,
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
  project_type: null,
  proposal_contract_type: null,
  proposed_tier_justification: null,
  proposed_tier: null,
  rev_score: null,
  risk: null,
  schedule: null,
  sector: null,
  segment: null,
  sole_source: null,
  solution_type: null,
  start_date: null,
  strategic_beachhead: null,
  strategic_importance: null,
  strategic: null,
  sub_k_sc: null,
  teaming_content: null,
  technical: null,
  ui: {
    dropdowns: {
      contract_types: [],
      customers: [],
      dependencies: [],
      mrs: [],
      schedules: [],
      strategics: [],
      subkscs: [],
      technicals: [],
    },
    proposalDropdowns: {
      international_domestic_commercials: [],
      l3harris_roles: [],
      opportunity_types: [],
      proposal_contract_types: [],
      sole_sources: [],
      solutions_types: [],
      strategic_beachheads: [],
      strategic_importances: [],
      teaming_contents: [],
    },
  },
});

export const calculatorSlice = createSlice({
  name: "calcSlice",
  initialState: getInitialState(),
  reducers: {},
  extraReducers: builder => {
    builder.addMatcher(
      projectApi.endpoints.getProject.matchFulfilled,
      ({ ui }, { payload }) => ({ ...payload, ui })
    );
    builder.addMatcher(
      tieringApi.endpoints.calculateTiering.matchFulfilled,
      (state, { payload }) => {
        state.combined_score = payload.combined_score;
        state.final_tier = payload.final_tier;
        state.impact = payload.impact;
        state.risk = payload.risk;
        state.calculated_tier = payload.tier;
      }
    );
    builder.addMatcher(
      miscApi.endpoints.loadDropdowns.matchFulfilled,
      (state, { payload }) => {
        state.ui.dropdowns = payload;
      }
    );
    builder.addMatcher(
      miscApi.endpoints.loadProposalDropdowns.matchFulfilled,
      (state, { payload }) => {
        state.ui.proposalDropdowns = payload;
      }
    );
  },
});

export const calculatorReducer = calculatorSlice.reducer;

/**
 *
 * @param {import("appStore").AppRootState} state
 */
export const selectTiering = state => {
  const {
    impact,
    risk,
    calculated_tier,
    final_tier,
    project_type,
  } = state.calculator;

  return { impact, risk, calculated_tier, final_tier, project_type };
};

/**
 * @param {import("appStore").AppRootState} state
 */
export const selectCalcState = state => state.calculator;

/**
 * @param {import("appStore").AppRootState} state
 */
export const selectUIState = state => state.calculator.ui;

/**
 * @param {import("appStore").AppRootState} state
 */
export const selectDropdowns = state => state.calculator.ui.dropdowns;

/**
 * @param {import("appStore").AppRootState} state
 */
export const selectProposalDropdowns = state =>
  state.calculator.ui.proposalDropdowns;
