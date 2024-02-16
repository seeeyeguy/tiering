// @flow
export type EnterpriseState = {
  id: number,
  etr_id: string | number,
  etr_number: string
  etr_name: string,
  etr_tier: number | null,
  etr_is_active: boolean | null,
  etr_division: string | null,
  etr_sector: string | null,
  etr_segment: string | null,
  etr_total_contract_value: number | null,
  etr_last_edited_at: string | null,
  etr_last_edited_by: string | null,
  etr_comments: string | null,
  etr_version_id: string | number | null,
};
