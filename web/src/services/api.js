import { createApi } from "@reduxjs/toolkit/query/react";
import ApiEndpoints from "utils/api";
import { axiosBaseQuery } from "utils/axiosBaseQuery";
import {
  dropdownNormalizer,
  proposalDropdownKeys,
} from "containers/score-calculator/calculator/dropdowns";
import {
  getCalcTieringData,
  getSaveTieringData,
  getSaveEnterpriseData,
  provideTags,
} from "./utilities";
import {
  crmDataTransform,
  pmeoDataTransform,
  projectDataTransform,
} from "./transforms";

const normPropOpts = dropdownNormalizer(proposalDropdownKeys);

/**
 * Create a tiering query object.
 */
function calculateTieringQuery(data) {
  return {
    url: ApiEndpoints.SCORE_CALCULATOR.v1.CALCULATE_TIERING,
    method: "POST",
    data,
  };
}

function saveTieringQuery(data) {
  return {
    url: ApiEndpoints.SCORE_CALCULATOR.v1.SAVE_TIERING,
    method: "POST",
    data,
  };
}

function saveEnterpriseQuery(data) {
  return {
    url: ApiEndpoints.TIERING.v1.SAVE_ENTERPRISE,
    method: "POST",
    data,
  };
}

/**
 * Application project service.
 */
export const api = createApi({
  baseQuery: axiosBaseQuery({ baseUrl: "" }),
  tagTypes: [
    "Project",
    "Tiering",
    "Enterprise",
    "PMEOData",
    "CRMData",
    "ProposalDropdowns",
    "ProjectDropdowns",
  ],
  endpoints: builder => ({
    getProject: builder.query({
      query: data => ({
        url: ApiEndpoints.SCORE_CALCULATOR.v1.FETCH_PROJECT_DATA,
        method: "POST",
        data,
      }),
      providesTags: result => provideTags("Project", result?.project_id),
      transformResponse: projectDataTransform,
    }),
    getEnterpriseRecord: builder.query({
      query: data => ({
        url: ApiEndpoints.TIERING.v1.GET_ENTERPRISE_RECORD,
        method: "POST",
        data,
      }),
      providesTags: result => provideTags("Enterprise", result?.etr_id),
    }),
    getPMEOData: builder.query({
      query: data => ({
        url: ApiEndpoints.SCORE_CALCULATOR.v1.PMEO_DATA,
        method: "POST",
        data,
      }),
      providesTags: (result, error, { pa_number }) =>
        provideTags("PMEOData", pa_number),
      transformResponse: pmeoDataTransform,
    }),
    getCRMData: builder.query({
      query: data => ({
        url: ApiEndpoints.SCORE_CALCULATOR.v1.CRM_DATA,
        method: "POST",
        data,
      }),
      providesTags: (result, error, { crmID }) => provideTags("CRMData", crmID),
      transformResponse: crmDataTransform,
    }),
    /** @type {import("./types").ApiQueryDefinition<{projects: import("./types").Project[], nResults: number}>} */
    searchProjects: builder.query({
      query: query => ({
        url: ApiEndpoints.SCORE_CALCULATOR.v1.SEARCH_PROJECTS,
        method: "POST",
        data: query,
      }),
      providesTags: result =>
        result
          ? [
              ...result.projects.map(({ project_id }) => ({
                type: "Project",
                id: project_id,
              })),
              { type: "Project", id: "LIST" },
            ]
          : [{ type: "Project", id: "LIST" }],
    }),
    markProjectInactive: builder.mutation({
      query: ({ project, user }) => ({
        url: ApiEndpoints.SCORE_CALCULATOR.v1.MARK_PROJECT_INACTIVE,
        method: "POST",
        data: { project, user },
      }),

      invalidatesTags: (result, error, { project }) => [
        { type: "Project", id: project },
      ],
    }),
    deleteProject: builder.mutation({
      query: id => ({
        url: ApiEndpoints.SCORE_CALCULATOR.v1.DELETE_PROJECT,
        method: "POST",
        data: { project: id },
      }),
      invalidatesTags: (result, error, id) => [{ type: "Project", id }],
    }),
    /** @type {import("./types").ApiQueryDefinition<import("./types").Tiering>} */
    calculateTiering: builder.query({
      query: state => calculateTieringQuery(getCalcTieringData(state)),
      providesTags: (result, error, { id }) => provideTags("Tiering", id),
    }),
    saveTiering: builder.mutation({
      query: state => saveTieringQuery({ ...getSaveTieringData(state) }),
      invalidatesTags: (result, error, { project }) =>
        project ? [{ type: "Project", id: project }] : ["Project"],
    }),
    saveAsNewTiering: builder.mutation({
      query: state =>
        saveTieringQuery({
          ...getSaveTieringData(state),
          forceCreateNew: true,
        }),
    }),
    saveEnterprise: builder.mutation({
      query: state => saveEnterpriseQuery({ ...getSaveEnterpriseData(state) }),
      invalidatesTags: (result, error, { enterprise }) =>
        enterprise ? [{ type: "Enterprise", id: enterprise }] : ["Enterprise"],
    }),
    saveAsNewEnterprise: builder.mutation({
      query: state =>
        saveEnterpriseQuery({
          ...getSaveEnterpriseData(state),
          forceCreateNew: true,
        }),
    }),
    /** @type {import("./types").ApiQueryDefinition<import("./types").ProjectDropdowns>} */
    loadProjectDropdowns: builder.query({
      query: () => ({
        url: ApiEndpoints.SCORE_CALCULATOR.v1.DROPDOWN_OPTIONS,
        method: "GET",
      }),
      providesTags: () => ["ProjectDropdowns"],
      transformResponse: ({ projects: _, ...rest }) => rest,
    }),
    /** @type {import("./types").ApiQueryDefinition<import("./types").ProposalDropdowns>} */
    loadProposalDropdowns: builder.query({
      query: () => ({
        url: ApiEndpoints.SCORE_CALCULATOR.v1.PROPOSAL_DROPDOWN_OPTIONS,
        method: "GET",
      }),
      providesTags: () => ["ProposalDropdowns"],
      transformResponse: ({ projects: _, ...rest }) => normPropOpts(rest),
    }),
  }),
});

export const {
  useSearchProjectsQuery,
  useSaveTieringMutation,
  useSaveAsNewTieringMutation,
  useSaveEnterpriseMutation,
  useSaveAsNewEnterpriseMutation,
  useMarkProjectInactiveMutation,
  useLoadProposalDropdownsQuery,
  useLoadProjectDropdownsQuery,
  useLazyGetCRMDataQuery,
  useLazyGetProjectQuery,
  useLazyGetPMEODataQuery,
  useGetProjectQuery,
  useGetEnterpriseRecordQuery,
  useGetPMEODataQuery,
  useGetCRMDataQuery,
  useDeleteProjectMutation,
  useCalculateTieringQuery,
} = api;
