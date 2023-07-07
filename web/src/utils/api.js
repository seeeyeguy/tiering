const api = {
  AUTH: {
    v1: {
      OIDC_AUTHENTICATE: "/oidc/authenticate/",
      OIDC_LOGOUT: "/oidc/logout/",
      SIGN_OUT: "/dsa_auth/v1/logout_user",
      GET_IS_AUTHENTICATED: "/dsa_auth/v1/get_is_authenticated",
      GET_API_HOST: "/dsa_auth/v1/get_api_host",
      GET_IS_ADMIN: "/dsa_auth/v1/get_is_admin",
      GET_IS_USER: "/dsa_auth/v1/get_is_user",
    },
  },
  ENTERPRISE: {
    v1: {
      DELETE_ENTERPRISE_RECORD: "/enterprise/v1/delete_enterprise_record",
    }
  },
  TIERING: {
    v1: {
      GET_MODE: "/tiering/v1/get_mode",
      GET_ENTERPRISE_RECORD: "/tiering/v1/get_enterprise_record",
      SEARCH_ENTERPRISE_RECORDS: "/tiering/v1/search_enterprise_records",
      GET_ETR_ID: "/tiering/v1/get_etr_id",
      SAVE_ENTERPRISE: "/tiering/v1/save_enterprise",
      GET_ETR_PA_MAPPINGS: "/tiering/v1/get_etr_pa_mappings",
      CHECK_IF_PROGRAM_IN_TIERING: "/tiering/v1/check_if_program_in_tiering",
      GET_CONN_STATUS: "/tiering/v1/get_conn_status",
      GET_PIM_INGEST_STATS: "/tiering/v1/get_pim_ingest_stats",
      GET_PIM_FILTERS: "/tiering/v1/get_pim_filters",
      GET_USE_PIM_FILTERS: "/tiering/v1/get_use_pim_filters",
      GET_CRM_MAPPINGS: "/tiering/v1/get_crm_mappings",
      GET_PMEO_MAPPINGS: "/tiering/v1/get_pmeo_mappings",
      GET_ORG_DATA: "/tiering/v1/get_org_data",
      GET_CRM_MAPPINGS_EXPORT: "/tiering/v1/get_crm_mapping_export",
      GET_EMAIL_SETTINGS: "/tiering/v1/get_email_settings",
      GET_UNMAPPED_CRM_DIVISIONS: "/tiering/v1/get_unmapped_crm_divisions",
      VALIDATE_CRM_MAPPINGS: "/tiering/v1/validate_crm_mappings",
      UPDATE_USE_PIM_FILTER: "/tiering/v1/update_use_pim_filter",
      UPDATE_CRM_MAPPINGS: "/tiering/v1/update_crm_mappings",
      UPDATE_EMAIL_SETTING: "/tiering/v1/update_email_setting",
      CLEAR_EMAIL_QUEUE: "/tiering/v1/clear_email_queue",
      UPSERT_PIM_FILTER: "/tiering/v1/upsert_pim_filter",
      UPSERT_CRM_MAPPING: "/tiering/v1/upsert_crm_mapping",
      UPSERT_PMEO_MAPPING: "/tiering/v1/upsert_pmeo_mapping",
      UPSERT_ORG_DATA: "/tiering/v1/upsert_org_data",
      UPSERT_ETR_PA_MAPPING: "/tiering/v1/upsert_etr_pa_mapping",
      VALIDATE_DUPLICATE_PIM_FILTER: "/tiering/v1/validate_duplicate_pim_filter",
      VALIDATE_DUPLICATE_CRM_MAPPING: "/tiering/v1/validate_duplicate_crm_mapping",
      VALIDATE_DUPLICATE_PMEO_MAPPING: "/tiering/v1/validate_duplicate_pmeo_mapping",
      VALIDATE_DUPLICATE_ORG_DATA: "/tiering/v1/validate_duplicate_org_data",
      VALIDATE_PARTIAL_ETR: "/tiering/v1/validate_partial_etr",
      VALIDATE_DUPLICATE_ETR_PA_MAPPING:
        "/tiering/v1/validate_duplicate_etr_pa_mapping",
    },
  },
  SCORE_CALCULATOR: {
    v1: {
      FETCH_PROJECT_DATA: "/score_calculator/v1/fetch_project_data",
      CALCULATE_TIERING: "/score_calculator/v1/calculate_tiering",
      SAVE_TIERING: "/score_calculator/v1/save_tiering",
      CALCULATE_AUTO_TIER: "/score_calculator/v1/calculate_auto_tier",
      PMEO_DATA: "/score_calculator/v1/pmeo_data",
      CRM_DATA: "/score_calculator/v1/crm_data",
      DROPDOWN_OPTIONS: "/score_calculator/v1/dropdown_options",
      PROPOSAL_DROPDOWN_OPTIONS: "/score_calculator/v1/proposal_dropdown_options",
      VALIDATE_OVERRIDE_PASSWORD: "/score_calculator/v1/validate_override",
      MARK_PROJECT_INACTIVE: "/score_calculator/v1/mark_project_inactive",
      SEARCH_PROJECTS: "/score_calculator/v1/search_projects",
      VALIDATE_PARTIAL_PROJECT: "/score_calculator/v1/validate_partial_project",
      VALIDATE_PARTIAL_PROPOSAL_PROJECT:
        "/score_calculator/v1/validate_partial_proposal_project",
      SEARCH_EMAIL_LOG: "/score_calculator/v1/search_email_log",
      EXPORT_EMAIL_LOG: "/score_calculator/v1/get_email_log_export",
      EXPORT_MISSING_PM: "/score_calculator/v1/get_missing_pm_export",
      DELETE_PROJECT: "/score_calculator/v1/delete_project",
      CHECK_IF_PA_ACTIVE: "/score_calculator/v1/check_if_pa_active",
      CHECK_IF_CRM_ACTIVE: "/score_calculator/v1/check_if_crm_active",
      REFRESH_COMPLETE_TIERING_TABLE_REPORT:
        "/score_calculator/v1/refresh_complete_tiering_table_report",
      COMPLETE_DATA_EXPORT: "/score_calculator/v1/get_complete_projects_export",
      ENTERPRISE_TIERING_EXPORT: "/score_calculator/v1/export_enterprise_tiering_table",
      FETCH_COMPLETE_TIERING_TABLE_REPORT_TIMESTAMP:
        "/score_calculator/v1/fetch_complete_tiering_table_report_timestamp",
      SUMMARIZED_DATA_EXPORT: "/score_calculator/v1/export_summarized_project_table",
      UPDATE_STRATEGIC_IMPORTANCE: "/score_calculator/v1/update_strategic_importance",
      VALIDATE_STRATEGIC_IMPORTANCE:
        "/score_calculator/v1/validate_strategic_importance",
      EXPORT_PURSUIT_PRIORITES: "/score_calculator/v1/get_pursuit_priorities_export",
      FETCH_STRATEGIC_IMPORTANCE:
        "/score_calculator/v1/fetch_project_strategic_importance",
      TIER_OVERRIDE_IMPORT: "/score_calculator/v1/tier_override_import",
      VALIDATE_TIER_OVERRIDE: "/score_calculator/v1/validate_tier_override",
      FETCH_PROJECT_ID: "/score_calculator/v1/fetch_project_id",
      SAVE_OVERRIDE_TIER: "/score_calculator/v1/save_override_tier",
    },
  },
  CHANGE_TRACKING: {
    v1: {
      FETCH_REVISION_LIST: "/score_calculator/v1/fetch_revision_list",
      GET_CHANGED: "/score_calculator/v1/get_changed_in_daterange",
      GET_QUERY_EXPORT: "/score_calculator/v1/get_query_export",
      DIFF_VERSIONS_BY_ID: "/score_calculator/v1/diff_versions",
    },
  },
};

export default api;
