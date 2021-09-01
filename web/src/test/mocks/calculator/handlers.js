/* eslint-disable import/no-extraneous-dependencies */
import { rest } from "msw";
import API from "utils/api";
import { projectDropdowns, proposalDropdowns, projects } from "./fixtures";

const handleDropdonws = rest.get(
  API.SCORE_CALCULATOR.v1.DROPDOWN_OPTIONS,
  (_, res, ctx) => {
    return res(ctx.json(projectDropdowns));
  }
);
const handlePropDropdown = rest.get(
  API.SCORE_CALCULATOR.v1.PROPOSAL_DROPDOWN_OPTIONS,
  (_, res, ctx) => {
    return res(ctx.json(proposalDropdowns));
  }
);
const handleSearchProjects = rest.post(
  API.SCORE_CALCULATOR.v1.SEARCH_PROJECTS,
  (req, res, ctx) => {
    return res(ctx.json({ projects, nResults: projects.length }));
  }
);
const handleFetchProjectData = rest.post(
  API.SCORE_CALCULATOR.v1.FETCH_PROJECT_DATA,
  (req, res, ctx) => {
    const { project_id } = req.body;
    const project = projects.find(p => p.id === project_id);
    return res(ctx.json(project));
  }
);
const handleCalculateTiering = rest.post(
  API.SCORE_CALCULATOR.v1.CALCULATE_TIERING,
  (req, res, ctx) => {
    return res(
      ctx.json({
        id: null,
        risk: 10 * Math.random(),
        impact: 0.5,
        combined_score: 5,
        tier: 3,
        final_tier: 3,
      })
    );
  }
);

export const calculatorHandlers = [
  handleDropdonws,
  handleCalculateTiering,
  handleFetchProjectData,
  handlePropDropdown,
  handleSearchProjects,
];
