import { isNonNil, parseFloatField } from "utils/fieldHelpers";

const PMEOKeyMap = {
  FinanceManager: "finance_manager",
  ContractManager: "contracts_manager",
  ProgramManager: "program_manager",
  StartDate: "start_date",
  EndDate: "end_date",
  ContractValue: "contract_value",
  ContractType: "contract_type",
  BusinessUnit: "business_unit",
  segment: "segment",
  sector: "sector",
  division: "division",
  mp: "mp",
  ProjectName: "proj_description",
};

const CRMKeyMap = {
  OpportunityName: "proj_description",
  ContractType: "proposal_contract_type",
  Segment: "segment",
  Sector: "sector",
  Division: "division",
  L3HarrisRole: "l3harris_role",
  EstimatedValue: "annual_revenue_in_millions",
  CompetitionType: "sole_source",
  OpportunityType: "opportunity_type",
  BDManager: "bd_manager",
};

/**
 * Filter nil values from PMEO data response to prevent current UI state values from
 * being overwritten.
 * @param {import("./types").PMEOData=} result
 * @returns {Partial<{
 *   finance_manager: string;
 *   contracts_manager: string;
 *   program_manager: string;
 *   start_date: string;
 *   end_date: string;
 *   contract_value: number;
 *   contract_type: string;
 *   business_unit: string;
 *   mp: string;
 *   segment: string;
 *   sector: string;
 *   division: string;
 *   project_description: string;
 * }>}
 */
export function pmeoDataTransform(result) {
  if (result === undefined || result === null) {
    return {};
  }
  const values = Object.entries(result);
  return values.reduce((acc, [key, value]) => {
    if (key == "ContractValue" && value > 0) {
      const mappedKey = PMEOKeyMap[key];
      return { ...acc, [mappedKey]: value };
    }
    if (isNonNil(value) && key != "ContractValue") {
      const mappedKey = PMEOKeyMap[key];
      return { ...acc, [mappedKey]: value };
    }
    return acc;
  }, {});
}

/**
 * Filter nil values from CRM data response to prevent current UI state values from
 * being overwritten.
 * @param {import("./types").CRMData=} result
 * @returns {Partial<{
 *  proj_description: string;
 *  proposal_contract_type: string;
 *  sector: string;
 *  l3harris_role: string;
 *  annual_revenue_in_millions: number;
 *  sole_source: string;
 *  opportunity_type: string;
 *  bd_manager: string
 * }>}
 */
export function crmDataTransform(result) {
  if (result === undefined || result === null) {
    return {};
  }
  const values = Object.entries(result);
  return values.reduce((acc, [key, value]) => {
    if (isNonNil(value)) {
      const mappedKey = CRMKeyMap[key];
      return { ...acc, [mappedKey]: value };
    }
    return acc;
  }, {});
}

/**
 * @param {import("./types").Project} result
 */
export function projectDataTransform(result) {
  const {
    annual_oi_annual_gross_margin_in_millions: oi,
    annual_revenue_in_millions: revenue,
  } = result;

  return {
    ...result,
    annual_oi_annual_gross_margin_in_millions: parseFloatField(oi),
    annual_revenue_in_millions: parseFloatField(revenue),
  };
}
