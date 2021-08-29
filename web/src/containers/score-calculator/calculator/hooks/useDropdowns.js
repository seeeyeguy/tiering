import {
  useLoadProjectDropdownsQuery,
  useLoadProposalDropdownsQuery,
} from "services/api";

/** @type {import("services/types").ProjectDropdowns} */
const defaultProjectDropdowns = {
  contract_types: [],
  customers: [],
  dependencies: [],
  mrs: [],
  schedules: [],
  strategics: [],
  subkscs: [],
  technicals: [],
};

/** @type {import("services/types").ProposalDropdowns} */
const defaultProposalDropdowns = {
  international_domestic_commercials: [],
  l3harris_roles: [],
  opportunity_types: [],
  proposal_contract_types: [],
  sole_sources: [],
  solution_types: [],
  strategic_beachheads: [],
  strategic_importances: [],
  teaming_contents: [],
  program_types: [],
};

/**
 * Loads project & proposal dropdowns.
 * @return {{
 *  projectDropdowns: import("services/types").ProjectDropdowns,
 *  proposalDropdowns: import("services/types").ProposalDropdowns
 * }} Project & proposal dropdown options.
 */
export const useDropdowns = () => {
  const { data: projectDropdowns = defaultProjectDropdowns } =
    useLoadProjectDropdownsQuery(undefined);
  const { data: proposalDropdowns = defaultProposalDropdowns } =
    useLoadProposalDropdownsQuery(undefined);
  return { projectDropdowns, proposalDropdowns };
};
