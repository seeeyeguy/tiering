import { createApi } from "@reduxjs/toolkit/query/react";
import {
  dropdownNormalizer,
  proposalDropdownKeys,
} from "containers/score-calculator/calculator/dropdowns";
import api from "utils/api";
import { axiosBaseQuery } from "utils/axiosBaseQuery";

export const miscApi = createApi({
  reducerPath: "miscApi",
  baseQuery: axiosBaseQuery({ baseUrl: "" }),
  tagTypes: ["DropdownOptions", "ProposalDropdownOptions"],
  endpoints: builder => ({
    loadDropdowns: builder.query({
      query: () => ({
        url: api.SCORE_CALCULATOR.v1.DROPDOWN_OPTIONS,
        method: "GET",
      }),
      providesTags: () => ["DropdownOptions"],
    }),
    loadProposalDropdowns: builder.query({
      query: () => ({
        url: api.SCORE_CALCULATOR.v1.PROPOSAL_DROPDOWN_OPTIONS,
        method: "GET",
      }),
      providesTags: () => ["ProposalDropdownOptions"],
      transformResponse: dropdownNormalizer(proposalDropdownKeys),
    }),
  }),
});

export const { useLoadDropdownsQuery, useLoadProposalDropdownsQuery } = miscApi;
