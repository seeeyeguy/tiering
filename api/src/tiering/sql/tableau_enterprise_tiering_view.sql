CREATE OR ALTER VIEW tiering_enterprise_view AS
    SELECT enterprise_tiering.etr_number as ETR_NUMBER,
        enterprise_tiering.etr_name as ETR_NAME,
        enterprise_tiering.etr_tier as ETR_TIER,
        enterprise_pa_mapping.pa_number as PA_NUMBER,
        enterprise_pa_mapping.program_name as PROGRAM_NAME,
        enterprise_pa_mapping.program_in_tiering as PROGRAM_IN_TIERING,
        enterprise_tiering.etr_is_active as ETR_IS_ACTIVE,
        enterprise_tiering.etr_segment as SEGMENT,
        enterprise_tiering.etr_sector as SECTOR,
        enterprise_tiering.etr_division as DIVISION,
        enterprise_tiering.etr_total_contract_value as TOTAL_CONTRACT_VALUE,
        enterprise_tiering.etr_last_edited_at as LAST_EDITED_AT,
        enterprise_tiering.etr_last_edited_by as LAST_EDITED_BY,
        enterprise_tiering.etr_comments as COMMENTS

    FROM enterprise_tiering FULL OUTER JOIN
    enterprise_pa_mapping on enterprise_tiering.etr_number = enterprise_pa_mapping.etr_number_id