/**
 * @fileoverview Represents the score-calculator's state which is for the most part the
 * same as the currently loaded project. This file also includes selectors for commonly
 * accessed state properties.
 */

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
    // When project is loaded, update the store with its state.
    builder.addMatcher(
      projectApi.endpoints.getProject.matchFulfilled,
      ({ ui }, { payload }) => ({ ...payload, ui })
    );

    builder.addMatcher(
      projectApi.endpoints.getProject.matchRejected,
      (
        state,
        {
          meta: {
            condition,
            arg: { originalArgs },
          },
        }
      ) => {
        if (condition) {
          return { ...projectApi.endpoints.getProject(originalArgs) };
        }
        return state;
      }
    );

    // When a new tiering value is computed for the currently active project, update
    // the store's state accordingly.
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

    // Add dropdowns to store's UI state on load.
    builder.addMatcher(
      miscApi.endpoints.loadDropdowns.matchFulfilled,
      (state, { payload }) => {
        state.ui.dropdowns = payload;
      }
    );

    // Add proposal dropdowns to store's UI state on laod.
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
 * Selector for the entire calculator state.
 *
 * Use with care as **any** change to the calculator state will cause this selector to
 * emit. Should probably be used with `selectFromResult`.
 *
 * @param {import("appStore").AppRootState} state
 */
export const selectCalcState = state => state.calculator;

/**
 * UI state selector.
 *
 * @param {import("appStore").AppRootState} state
 */
export const selectUIState = state => state.calculator.ui;

/**
 * Project dropdown options selector.
 *
 * @param {import("appStore").AppRootState} state
 */
export const selectDropdowns = state => state.calculator.ui.dropdowns;

/**
 * Proposal dropdown options selector.
 *
 * @param {import("appStore").AppRootState} state
 */
export const selectProposalDropdowns = state =>
  state.calculator.ui.proposalDropdowns;
