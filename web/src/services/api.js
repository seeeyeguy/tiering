import { createApi } from "@reduxjs/toolkit/query/react";
import ApiEndpoints from "utils/api";
import validApiKeys from "containers/score-calculator/calculator/resources/validAPIStateKeys.json";
import { axiosBaseQuery } from "utils/axiosBaseQuery";
import {
  dropdownNormalizer,
  proposalDropdownKeys,
} from "containers/score-calculator/calculator/dropdowns";
import { filterState, provideTags } from "./utilities";

const normPropOpts = dropdownNormalizer(proposalDropdownKeys);
const filterCalcTierState = filterState(validApiKeys.calculateTiering);

/**
 * Create a project query object.
 */
function getProjectQuery(data) {
  return {
    url: ApiEndpoints.SCORE_CALCULATOR.v1.FETCH_PROJECT_DATA,
    method: "POST",
    data,
  };
}
/**
 * Create a tiering query object.
 */
function getTieringQuery(data) {
  return {
    url: ApiEndpoints.SCORE_CALCULATOR.v1.CALCULATE_TIERING,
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
    "PMEOData",
    "CRMData",
    "ProposalDropdowns",
    "ProjectDropdowns",
  ],
  endpoints: builder => ({
    getProject: builder.query({
      query: project => getProjectQuery({ project_id: project }),
      providesTags: result => provideTags("Project", result?.project_id),
    }),
    getProjectByNameAndPA: builder.query({
      query: ({ name, pa }) =>
        getProjectQuery({ proj_description: name, pa_number: pa }),
      providesTags: (result, error, { pa_number }) => provideTags("Project", pa_number),
    }),
    getProjectByCRM: builder.query({
      query: crm => getProjectQuery({ opportunity_id: crm }),
      providesTags: (result, error, crm) => provideTags("Project", crm),
    }),
    getProjectByVersion: builder.query({
      query: version => getProjectQuery({ version_id: version }),
      providesTags: (result, error, version) => provideTags("Project", version),
    }),
    getPMEOData: builder.query({
      query: data => ({
        url: ApiEndpoints.SCORE_CALCULATOR.v1.PMEO_DATA,
        method: "POST",
        data,
      }),
      providesTags: (result, error, { pa_number }) =>
        provideTags("PMEOData", pa_number),
    }),
    getCRMData: builder.query({
      query: ({ crmID, projectID }) => ({
        url: ApiEndpoints.SCORE_CALCULATOR.v1.CRM_DATA,
        method: "POST",
        data: { crm_id: crmID, project_id: projectID },
      }),
      providesTags: (result, error, { crmID }) => provideTags("CRMData", crmID),
    }),
    searchProjects: builder.query({
      query: query => ({
        url: ApiEndpoints.SCORE_CALCULATOR.v1.SEARCH_PROJECTS,
        method: "POST",
        data: query,
      }),
      providesTags: result =>
        result
          ? [
              ...Object.values(result).map(({ project_id }) => ({
                type: "Project",
                id: project_id,
              })),
              { type: "Project", id: "LIST" },
            ]
          : [{ type: "Project", id: "LIST" }],
    }),
    markProjectInactive: builder.mutation({
      query: ({ project, user }) => getProjectQuery({ project, user }),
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
    calculateTiering: builder.query({
      query: state => getTieringQuery(filterCalcTierState(state)),
      providesTags: (result, error, { id }) => provideTags("Tiering", id),
    }),
    saveTiering: builder.mutation({
      query: state => getTieringQuery({ ...filterCalcTierState(state), save: true }),
      invalidatesTags: (result, error, { id }) =>
        id ? [{ type: "Tiering", id }] : ["Tiering"],
    }),
    saveAsNewTiering: builder.mutation({
      query: state =>
        getTieringQuery({
          ...filterCalcTierState(state),
          save: true,
          forceCreateNew: true,
        }),
      invalidatesTags: (result, error, { id }) =>
        id
          ? [
              { type: "Project", id },
              { type: "Tiering", id },
            ]
          : [{ type: "Project", id: "LIST" }, "Project", "Tiering"],
    }),
    loadProjectDropdowns: builder.query({
      query: () => ({
        url: ApiEndpoints.SCORE_CALCULATOR.v1.DROPDOWN_OPTIONS,
        method: "GET",
      }),
      providesTags: () => ["ProjectDropdowns"],
      transformResponse: ({ projects: _, ...rest }) => rest,
    }),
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
  useGetProjectQuery,
  useGetProjectByVersionQuery,
  useGetProjectByNameAndPAQuery,
  useGetProjectByCRMQuery,
  useDeleteProjectMutation,
  useMarkProjectInactiveMutation,
  useSearchProjectsQuery,
  useCalculateTieringQuery,
  useSaveAsNewTieringMutation,
  useSaveTieringMutation,
  useLoadProjectDropdownsQuery,
  useLoadProposalDropdownsQuery,
  useLazyGetProjectQuery,
  useLazyGetProjectByCRMQuery,
  useLazyGetProjectByNameAndPAQuery,
  useLazyGetProjectByVersionQuery,
} = api;
