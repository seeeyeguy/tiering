// @flow
export type EnterpriseState = {
  id: string | number | null,
  etr_id: string | number | null,
  etr_number: string | number | null,
  etr_name: string | null,
  etr_tier: number | null,
  etr_is_active: boolean | null,
  etr_division: string | null,
  etr_sector: string | null,
  etr_segment: string | null,
  etr_last_edited_at: string | null,
  etr_last_edited_by: string | null,
  etr_comments: string | null,
  etr_version_id: string | number | null,
};
