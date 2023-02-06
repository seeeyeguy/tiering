import { useCalculateTieringQuery } from "services/api";
import { useAppSelector } from "appStore";
import { PROJECT_TYPE } from "containers/score-calculator/calculator/CostFields";
import { calculateAutoTier } from "containers/score-calculator/calculator/api";

const calculateTieringKeys = {
  [PROJECT_TYPE.PROGRAM]: [
    "annual_revenue_in_millions",
    "annual_oi_annual_gross_margin_in_millions",
    "project_type",
  ],
  [PROJECT_TYPE.PROPOSAL]: ["annual_revenue_in_millions", "project_type"],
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
  calculated_tier: null,
  final_tier: null,
};

export function useTiering() {
  // Fields affecting tiering computation
  const fieldsOfInterest = useAppSelector(state =>
    selectFieldsOfInterest(state.calculator)
  );
  // Tiering calculation is done whenever a field of interest is changed.
  const { data } = useCalculateTieringQuery(fieldsOfInterest, {
    refetchOnMountOrArgChange: 60,
  });

  return { ...(data ?? emptyTiering), project_type: fieldsOfInterest.project_type };
}
