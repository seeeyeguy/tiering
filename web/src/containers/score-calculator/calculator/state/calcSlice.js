// Matchers use Immer internally so its okay to write "mutate" state within them.
/* eslint-disable no-param-reassign */
import { createSlice } from "@reduxjs/toolkit";
import { projectApi } from "services/project";
import { tieringApi } from "services/tiering";
import { miscApi } from "services/misc";
import { createProject } from "services/utilities";

/**
 * @type {() => Omit<import("services/types").Project, "id" | "project_id"> & {ui: import("./types").UIState}}
 */
const getInitialState = () => ({
  ...createProject(),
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
