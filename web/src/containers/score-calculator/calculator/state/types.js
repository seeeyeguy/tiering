// @flow

export type DropdownOptions = {
  contract_types: string[],
  customers: string[],
  dependencies: string[],
  mrs: string[],
  schedules: string[],
  strategics: string[],
  subkscs: string[],
  technicals: string[],
};

export type ProposalDropdownOptions = {
  international_domestic_commercials: string[],
  l3harris_roles: string[],
  opportunity_types: string[],
  proposal_contract_types: string[],
  sole_sources: string[],
  solutions_types: string[],
  strategic_beachheads: string[],
  strategic_importances: string[],
  teaming_contents: string[],
};

export type UIState = {
  dropdowns: DropdownOptions,
  proposalDropdowns: ProposalDropdownOptions,
};
