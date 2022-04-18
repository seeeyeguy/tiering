import { createSlice } from "@reduxjs/toolkit";
import { PROJECT_TYPE } from "containers/score-calculator/calculator/CostFields";
import SegmentSectorDivisionMapping from "./resources/segmentSectorDivisionMapping.json";
import { api } from "services/api";
import { isNonNil } from "utils/fieldHelpers";

/** @typedef {import("./types").CalculatorState} State */

/** @type {State} */
const defaultState = {
  id: null,
  project_id: null,
  version_id: null,
  annual_oi_annual_gross_margin_in_millions: null,
  annual_revenue_in_millions: null,
  bd_manager: "Not Specified",
  bd_manager_email: null,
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
  division: null,
  end_date: null,
  final_tier: null,
  finance_manager: "Not Specified",
  finance_manager_email: null,
  impact: null,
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
  sector: null,
  segment: null,
  sole_source: null,
  solution_type: null,
  start_date: null,
  strategic_beachhead: null,
  strategic_importance: null,
  strategic: null,
  sub_k_sc: null,
  technical: null,
};

/**
 * Merges default state for `calculatorSlice` with the provided initial state to create
 * a new state object.
 * @param init Initial calculator state data.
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
     * `value` to assign.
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
  extraReducers: builder => {
    // If a PMEO data request for the currently active program is fulfilled, update
    // the calculator state with the response data.
    builder.addMatcher(
      api.endpoints.getPMEOData.matchFulfilled,
      (slice, { payload, meta: { arg } }) => {
        const paNumber = arg.originalArgs?.pa_number ?? null;
        if (isNonNil(paNumber) && paNumber === slice.pa_number) {
          Object.keys(payload).forEach(key => {
            slice[key] = payload[key];
          });
        }
      }
    );
    // If a CRM data request for the currently active program is fulfilled, update
    // the calculator state with the response data.
    builder.addMatcher(
      api.endpoints.getCRMData.matchFulfilled,
      (slice, { payload, meta: { arg } }) => {
        const crm_id = arg.originalArgs?.crm_id ?? null;
        if (isNonNil(crm_id) && crm_id === slice.opportunity_id) {
          Object.keys(payload).forEach(key => {
            let replaceWithCRM = true;

            if (key === "segment") {
              if (
                !isNonNil(payload[key]) &&
                SegmentSectorDivisionMapping[slice[key]] &&
                !SegmentSectorDivisionMapping[payload[key]]
              ) {
                replaceWithCRM = false;
              }
            } else if (key === "sector") {
              if (
                !isNonNil(payload[key]) &&
                SegmentSectorDivisionMapping[slice["segment"]][slice[key]] &&
                !SegmentSectorDivisionMapping[slice["segment"]][payload[key]]
              ) {
                replaceWithCRM = false;
              }
            } else if (key === "division") {
              if (
                !isNonNil(payload[key]) &&
                SegmentSectorDivisionMapping[slice["segment"]][slice["sector"]][
                  slice[key]
                ] &&
                !SegmentSectorDivisionMapping[slice["segment"]][slice["sector"]][
                  payload[key]
                ]
              ) {
                replaceWithCRM = false;
              }
            } else {
              slice[key] = payload[key];
              replaceWithCRM = false;
            }

            if (replaceWithCRM) slice[key] = payload[key];
          });
        }
      }
    );
  },
});

export const calculatorReducer = calculatorSlice.reducer;
export const { updateField, updateFields } = calculatorSlice.actions;
