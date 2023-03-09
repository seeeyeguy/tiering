import { createSlice } from "@reduxjs/toolkit";
import { api } from "services/api";
import { isNonNil } from "utils/fieldHelpers";

/** @typedef {import("containers/enterprise-record/enterprise/types").EnterpriseState} State */

/** @type {State} */
const defaultState = {
  id: null,
  etr_id: null,
  etr_version_id: null,
  etr_number: null,
  etr_name: "",
  etr_tier: null,
  etr_is_active: true,
  etr_segment: null,
  etr_sector: null,
  etr_division: null,
  etr_last_edited_at: Date.now().toLocaleString(),
  etr_last_edited_by: "",
  etr_comments: "",
};

/**
 * Merges default state for `enterpriseSlice` with the provided initial state to create
 * a new state object.
 * @param init Initial enterprise state data.
 */
export function createEtrState(init = {}) {
  return { ...defaultState, ...init };
}

export const enterpriseSlice = createSlice({
  name: "enterpriseSlice",
  initialState: defaultState,
  reducers: {
    /**
     * Update a single state property.
     * @param slice The current enterprise state.
     * @param action An action with paylaod specifying the state `key` to update and the
     * `value` to assign.
     */
    updateEtrField: (slice, { payload: { key, value } }) => {
      slice[key] = value;
    },
    /**
     * Update a subset of or all state properties.
     * @param slice The current enterprise state.
     * @param action An action with a payload carrying a partial state update.
     */
    updateEtrFields: (slice, { payload }) => ({
      ...slice,
      ...payload,
    }),
  },
});

export const enterpriseReducer = enterpriseSlice.reducer;
export const { updateEtrField, updateEtrFields } = enterpriseSlice.actions;
