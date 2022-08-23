import { useCalculateTieringQuery } from "services/api";
import { useAppSelector } from "appStore";
import { PROJECT_TYPE } from "containers/score-calculator/calculator/CostFields";

const calculateTieringKeys = {
  [PROJECT_TYPE.IRAD]: ["irad_current_fy_cost"],
  [PROJECT_TYPE.PROGRAM]: [
    "annual_revenue_in_millions",
    "annual_oi_annual_gross_margin_in_millions",
    "project_type",
  ],
  [PROJECT_TYPE.PROPOSAL]: ["annual_revenue_in_millions", "project_type"],
};

/**
 * Determine if state has necessary values to calculate tiering result.
 */
const shouldRecalculate = state => {
  const requiredKeys = calculateTieringKeys[state.project_type];
  if (requiredKeys === undefined) {
    return false;
  }
  const hasRequiredState = requiredKeys.reduce(
    (acc, curr) => acc && !!state[curr],
    true
  );
  return hasRequiredState;
};

// Tiering should be recalculated when any of these fields change.
const selectFieldsOfInterest = state => {
  const {
    id,
    annual_oi_annual_gross_margin_in_millions,
    annual_revenue_in_millions,
    contract_type,
    contract_value,
    customer,
    dependency,
    end_date,
    irad_current_fy_cost,
    l3harris_role,
    mr,
    opportunity_id,
    opportunity_type,
    override_tier,
    pa_number,
    program_type,
    project_type,
    proposal_contract_type,
    proposed_tier,
    schedule,
    sector,
    segment,
    sole_source,
    solution_type,
    start_date,
    strategic_beachhead,
    strategic_importance,
    strategic,
    sub_k_sc,
    technical,
  } = state;
  return {
    id,
    annual_oi_annual_gross_margin_in_millions,
    annual_revenue_in_millions,
    contract_type,
    contract_value,
    customer,
    dependency,
    end_date,
    irad_current_fy_cost,
    l3harris_role,
    mr,
    opportunity_id,
    opportunity_type,
    override_tier,
    pa_number,
    program_type,
    project_type,
    proposal_contract_type,
    proposed_tier,
    schedule,
    sector,
    segment,
    sole_source,
    solution_type,
    start_date,
    strategic_beachhead,
    strategic_importance,
    strategic,
    sub_k_sc,
    technical,
  };
};

const emptyTiering = {
  id: null,
  risk: null,
  impact: null,
  combined_score: null,
  tier: null,
  final_tier: null,
};

export function useTiering() {
  // Fields affecting tiering computation
  const fieldsOfInterest = useAppSelector(state =>
    selectFieldsOfInterest(state.calculator)
  );
  const skip = !shouldRecalculate(fieldsOfInterest);
  const { data } = useCalculateTieringQuery(fieldsOfInterest, {
    skip,
    refetchOnMountOrArgChange: 60,
  });
  return skip
    ? { ...emptyTiering, project_type: fieldsOfInterest.project_type }
    : { ...(data ?? emptyTiering), project_type: fieldsOfInterest.project_type };
}
