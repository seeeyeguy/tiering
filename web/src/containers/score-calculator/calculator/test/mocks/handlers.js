/* eslint-disable import/no-extraneous-dependencies */
import { rest } from "msw";
import API from "utils/api";
import {
  dropdowns,
  proposalDropdowns,
  projectSearchResult,
  tieringProject,
} from "./fixtures";

export const handlers = [
  rest.get(API.SCORE_CALCULATOR.v1.DROPDOWN_OPTIONS, (_, res, ctx) => {
    return res(ctx.json(dropdowns));
  }),
  rest.get(API.SCORE_CALCULATOR.v1.PROPOSAL_DROPDOWN_OPTIONS, (_, res, ctx) => {
    return res(ctx.json(proposalDropdowns));
  }),
  rest.post(API.SCORE_CALCULATOR.v1.SEARCH_PROJECTS, (req, res, ctx) => {
    return res(ctx.json(projectSearchResult));
  }),
  rest.post(API.SCORE_CALCULATOR.v1.FETCH_PROJECT_DATA, (req, res, ctx) => {
    return rest(ctx.json(tieringProject));
  }),
  rest.get("*", (req, res, ctx) => res(ctx.status(200), ctx.json({}))),
  rest.post("*", (req, res, ctx) => res(ctx.status(200), ctx.json({}))),
  rest.patch("*", (req, res, ctx) => res(ctx.status(200), ctx.json({}))),
  rest.put("*", (req, res, ctx) => res(ctx.status(200), ctx.json({}))),
  rest.delete("*", (req, res, ctx) => res(ctx.status(200), ctx.json({}))),
];
