// @flow

import { createApi } from "@reduxjs/toolkit/query/react";
import api from "utils/api";
import { axiosBaseQuery } from "utils/axiosBaseQuery";
import { provideTags } from "./utilities";
import type { CRMData, PMEOData, Project } from "./types";

/**
 * Create a query object for a project request.
 *
 * @template T
 * @param {T} data
 */
function getProjectQuery(data) {
  return {
    url: api.SCORE_CALCULATOR.v1.FETCH_PROJECT_DATA,
    method: "POST",
    data,
  };
}

/**
 * Application project service.
 */
export const projectApi = createApi({
  reducerPath: "projectApi",
  baseQuery: axiosBaseQuery({ baseUrl: "" }),
  tagTypes: ["Project", "PMEOData", "CRMData"],
  refetchOnMountOrArgChange: true, // Every time the loaded project changes, refetch its data.
  endpoints: builder => ({
    getProject: builder.query({
      query: project => getProjectQuery({ project_id: project }),
      providesTags: (result: Project) =>
        provideTags("Project", result?.project_id),
    }),
    getProjectByNameAndPA: builder.query({
      query: ({ name, pa }) =>
        getProjectQuery({ proj_description: name, pa_number: pa }),
      providesTags: (result: Project) =>
        provideTags("Project", result?.project_id),
    }),
    getProjectByCRM: builder.query({
      query: crm => getProjectQuery({ opportunity_id: crm }),
      providesTags: (result: Project) =>
        provideTags("Project", result?.project_id),
    }),
    getProjectByVersion: builder.query({
      query: version => getProjectQuery({ version_id: version }),
      providesTags: (result: Project) =>
        provideTags("Project", result?.project_id),
    }),
    getPMEOData: builder.query({
      query: data => ({
        url: api.SCORE_CALCULATOR.v1.PMEO_DATA,
        method: "POST",
        data,
      }),
      providesTags: (_result: PMEOData, _error, args) =>
        provideTags("PMEOData", args.pa_number),
    }),
    getCRMData: builder.query({
      query: ({ crmID, projectID }) => ({
        url: api.SCORE_CALCULATOR.v1.CRM_DATA,
        method: "POST",
        data: { crm_id: crmID, project_id: projectID },
      }),
      providesTags: (_result: CRMData, _error, args) =>
        provideTags("CRMData", args.crmID),
    }),
    searchProjects: builder.query({
      query: query => ({
        url: api.SCORE_CALCULATOR.v1.SEARCH_PROJECTS,
        method: "POST",
        data: query,
      }),
      providesTags: (result: { [x: number]: Project }, _error, _arg) =>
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
      invalidatesTags: (_result, _error, { project }) => [
        { type: "Project", id: project },
      ],
    }),
    deleteProject: builder.mutation({
      query: id => ({
        url: api.SCORE_CALCULATOR.v1.DELETE_PROJECT,
        method: "POST",
        data: { project: id },
      }),
      invalidatesTags: (_result, _error, id) => [{ type: "Project", id }],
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
} = projectApi;
