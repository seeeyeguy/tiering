import {
  useLoadProjectDropdownsQuery,
  useLoadProposalDropdownsQuery,
} from "services/api";

/** @type {import("services/types").ProjectDropdowns} */
export const defaultProjectDropdowns = {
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
export const defaultProposalDropdowns = {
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
 */
export const useDropdowns = () => {
  const {
    data: projectDropdowns = defaultProjectDropdowns,
  } = useLoadProjectDropdownsQuery(undefined);
  const {
    data: proposalDropdowns = defaultProposalDropdowns,
  } = useLoadProposalDropdownsQuery(undefined);
  return { projectDropdowns, proposalDropdowns };
};
