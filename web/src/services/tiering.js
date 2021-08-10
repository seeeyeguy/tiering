import { createApi } from "@reduxjs/toolkit/query/react";
import validApiKeys from "containers/score-calculator/calculator/resources/validAPIStateKeys.json";
import api from "utils/api";
import { axiosBaseQuery } from "utils/axiosBaseQuery";
import { filterState, provideTags } from "./utilities";

const filterCalcTierState = filterState(validApiKeys.calculateTiering);

/**
 * @template T
 * @param {T} data
 */
function getTieringQuery(data) {
  return {
    url: api.SCORE_CALCULATOR.v1.CALCULATE_TIERING,
    method: "POST",
    data,
  };
}

export const tieringApi = createApi({
  reducerPath: "tieringApi",
  baseQuery: axiosBaseQuery({ baseUrl: "" }),
  tagTypes: ["Tiering"],
  endpoints: builder => ({
    calculateTiering: builder.query({
      /**
       * Calculate project tiering.
       * @param {Partial<import("./types").Project>} state Current project state.
       */
      query: state => getTieringQuery(filterCalcTierState(state)),
      providesTags: result => provideTags("Tiering", result?.id),
    }),
    /**
     *
     */
    saveTiering: builder.mutation({
      /**
       * Calculate & save project tiering.
       * @param {Partial<import("./types").Project>} state Current project state.
       */
      query: state =>
        getTieringQuery({ ...filterCalcTierState(state), save: true }),
      providesTags: result => provideTags("Tiering", result?.id),
    }),
    saveAsNewTiering: builder.mutation({
      query: state =>
        getTieringQuery({
          ...filterCalcTierState(state),
          save: true,
          forceCreateNew: true,
        }),
      providesTags: result => provideTags("Tiering", result?.id),
    }),
  }),
});

export const {
  useCalculateTieringQuery,
  useSaveAsNewTieringMutation,
  useSaveTieringMutation,
} = tieringApi;
