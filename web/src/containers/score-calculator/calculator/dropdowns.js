import { last, filterFalsey, first } from "utils/arrays";

export const dropdownKeys = Object.freeze([
  "contract_types",
  "customers",
  "dependencies",
  "mrs",
  "schedules",
  "strategics",
  "subkscs",
  "technicals",
]);

export const proposalDropdownKeys = Object.freeze([
  "proposal_contract_types",
  "strategic_importances",
  "program_types",
  "solution_types",
  "sole_sources",
  "l3harris_roles",
  "strategic_beachheads",
  "opportunity_types",
]);

/**
 * Creates a normalizing function which removes falsey values
 * from every dropdown option list.
 * @param {string[]} keys
 */
export const dropdownNormalizer = keys => {
  /** @type {function(Object.<string, string[]>): Object.<string, string[]>} */
  const normalizeFn = data =>
    keys.reduce((acc, key) => {
      acc[key] = filterFalsey(data[key]);
      return acc;
    }, {});
  return normalizeFn;
};
/**
 * Create a map of default dropdown options.
 * @param {Object.<string, string[]>} state
 */
export const defaultDropdowns = state => ({
  contract_type: last(state.contract_types),
  customer: last(state.customers),
  dependency: last(state.dependencies),
  mr: last(state.mrs),
  schedule: last(state.schedules),
  strategic: last(state.strategics),
  sub_k_sc: last(state.subkscs),
  technical: last(state.technicals),
});

/**
 * Creates a map of default proposal dropdown options.
 * @param {Object.<string, string[]>} state
 */
export const defaultProposalDropdowns = state => ({
  proposal_contract_type: last(state.proposal_contract_types),
  strategic_importance: first(state.strategic_importances),
  program_type: last(state.program_types),
  solution_type: last(state.solution_types),
  sole_source: last(state.sole_sources),
  l3harris_role: last(state.l3harris_roles),
  strategic_beachhead: last(state.strategic_beachheads),
  opportunity_type: first(state.opportunity_types),
});
