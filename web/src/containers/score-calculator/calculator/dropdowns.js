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
 */
export const dropdownNormalizer = keys => {
  const normalizeFn = data =>
    keys.reduce((acc, key) => ({ ...acc, [key]: filterFalsey(data[key]) }), {});
  return normalizeFn;
};

/**
 * Create a map of default dropdown options.
 */
export const getDefaultProjectOptions = state => ({
  contract_type: last(state?.contract_types) ?? "",
  customer: last(state?.customers) ?? "",
  dependency: last(state?.dependencies) ?? "",
  mr: last(state?.mrs) ?? "",
  schedule: last(state?.schedules) ?? "",
  strategic: last(state?.strategics) ?? "",
  sub_k_sc: last(state?.subkscs) ?? "",
  technical: last(state?.technicals) ?? "",
});

/**
 * Creates a map of default proposal dropdown options.
 */
export const getDefaultProposalOptions = state => ({
  proposal_contract_type: last(state?.proposal_contract_types) ?? "",
  strategic_importance: first(state?.strategic_importances) ?? "",
  program_type: last(state?.program_types) ?? "",
  solution_type: last(state?.solution_types) ?? "",
  sole_source: last(state?.sole_sources) ?? "",
  l3harris_role: last(state?.l3harris_roles) ?? "",
  strategic_beachhead: last(state?.strategic_beachheads) ?? "",
  opportunity_type: first(state?.opportunity_types) ?? "",
});
