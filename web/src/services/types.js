// @flow
import type { QueryDefinition } from "@reduxjs/toolkit/query/react";

export type Project = {
  id: string | number,
  annual_oi_annual_gross_margin_in_millions: string | number | null,
  annual_revenue_in_millions: string | number | null,
  bd_manager_email: string[] | null,
  bd_manager: string | null,
  business_unit: string | null,
  calculated_tier: number | null,
  capital_proposal: number | null,
  combined_score: number | null,
  comments: string | null,
  contract_number: string | number | null,
  contract_type: string | null,
  contract_value: number | null,
  contracts_manager_email: string[] | null,
  contracts_manager: string | null,
  cost_score: number | null,
  customer: string | null,
  dependency: string | null,
  direct_sales: string | null,
  division: string,
  end_date: string | null,
  final_tier: number | null,
  finance_manager_email: string[] | null,
  finance_manager: string | null,
  impact: number | null,
  international_domestic_commercial: string | null,
  irad_current_fy_cost: number | string | null,
  irad_proposal: number | null,
  is_active_locked: boolean,
  is_active: boolean,
  l3harris_role: string | null,
  last_edited_at: string,
  last_edited_by: string,
  mp: string | null,
  mr: string | null,
  oi_score: number | null,
  opportunity_id: string | number | null,
  opportunity_type: string | null,
  original_source: string | null,
  override_tier: number | null,
  pa_number: string | number | null,
  program_manager_email: string[] | null,
  program_manager: string | null,
  program_type: string | null,
  proj_description: string,
  project_id: string | number,
  project_type: string,
  proposal_contract_type: string | null,
  proposed_tier_justification: string | null,
  proposed_tier: number | null,
  rev_score: number | null,
  risk: number | null,
  schedule: string | null,
  sector: string,
  segment: string,
  sole_source: string | null,
  solution_type: string | null,
  start_date: string | null,
  strategic_beachhead: string | null,
  strategic_importance: string | null,
  strategic: string | null,
  sub_k_sc: string | null,
  teaming_content: string | null,
  technical: string | null,
  version_id: string | number,
};

export type Tiering = {
  id: number | null,
  combined_score: number | null,
  final_tier: number | null,
  impact: number | null,
  risk: number | null,
  tier: number | null,
};

export type PMEOData = {
  FinanceManager: string | null,
  ContractManager: string | null,
  ProgramManager: string | null,
  StartDate: string | null,
  EndDate: string | null,
  ContractValue: number | null,
  BusinessUnit: string | null,
  segment: string | null,
  sector: string | null,
  division: string | null,
};

export type CRMData = {
  OpportunityName: string | null,
  EstimatedValue: number | null,
  Sector: string | null,
  ContractType: string | null,
  CompetitionType: string | null,
  L3HarrisRole: string | null,
  ProgramManager: string | null,
  OpportunityType: string | null,
};

export type ProjectDropdowns = {
  contract_types: string[],
  customers: string[],
  dependencies: string[],
  mrs: string[],
  schedules: string[],
  strategics: string[],
  subkscs: string[],
  technicals: string[],
};

export type ProposalDropdowns = {
  international_domestic_commercials: string[],
  l3harris_roles: string[],
  opportunity_types: string[],
  proposal_contract_types: string[],
  program_types: string[],
  sole_sources: string[],
  solution_types: string[],
  strategic_beachheads: string[],
  strategic_importances: string[],
  teaming_contents: string[],
};

type TagTypes =
  | "Project"
  | "Tiering"
  | "PMEOData"
  | "CRMData"
  | "ProposalDropdowns"
  | "ProjectDropdowns";

type RequestMethod =
  | "GET"
  | "DELETE"
  | "HEAD"
  | "OPTIONS"
  | "POST"
  | "PUT"
  | "PATCH"
  | "LINK"
  | "UNLINK";

export type ApiQueryDefinition<T> = QueryDefinition<
  any,
  (args: { url: string, method: RequestMethod, data: any }) => Promise<
    | {
        data: any,
        error?: undefined,
      }
    | {
        error: {
          status: number | undefined,
          data: any,
        },
        data?: undefined,
      }
  >,
  TagTypes,
  T,
  string
>;
