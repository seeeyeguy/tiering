/* eslint-disable import/no-extraneous-dependencies */
import { rest } from "msw";
import API from "utils/api";
import { dropdowns, proposalDropdowns } from "./fixtures";

export const handlers = [
  rest.get(API.SCORE_CALCULATOR.v1.DROPDOWN_OPTIONS, (_, res, ctx) => {
    return res(ctx.json(dropdowns));
  }),
  rest.get(API.SCORE_CALCULATOR.v1.PROPOSAL_DROPDOWN_OPTIONS, (_, res, ctx) => {
    return res(ctx.json(proposalDropdowns));
  }),
];
