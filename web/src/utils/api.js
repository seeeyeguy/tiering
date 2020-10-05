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
  TIERING: {
    v1: {
      GET_MODE: "/tiering/v1/get_mode",
    },
  },
  SCORE_CALCULATOR: {
    v1: {
      FETCH_PROJECT_DATA: "/score_calculator/v1/fetch_project_data",
      CALCULATE_TIERING: "/score_calculator/v1/calculate_tiering",
      PROGRAM_CONTRACTS_NAME: "/score_calculator/v1/program_contracts_name",
      FINANCE_NAME: "/score_calculator/v1/finance_name",
      START_DATE: "/score_calculator/v1/start_date",
      END_DATE: "/score_calculator/v1/end_date",
      CONTRACT_VALUE: "/score_calculator/v1/contract_value",
      DROPDOWN_OPTIONS: "/score_calculator/v1/dropdown_options",
      PROPOSAL_DROPDOWN_OPTIONS:
        "/score_calculator/v1/proposal_dropdown_options",
      VALIDATE_OVERRIDE_PASSWORD: "/score_calculator/v1/validate_override",
      MARK_PROJECT_INACTIVE: "/score_calculator/v1/mark_project_inactive",
      SEARCH_PROJECTS: "/score_calculator/v1/search_projects",
      VALIDATE_PARIAL_PROJECT: "/score_calculator/v1/validate_partial_project",
      SEARCH_EMAIL_LOG: "/score_calculator/v1/search_email_log",
      EXPORT_EMAIL_LOG: "/score_calculator/v1/get_email_log_export",
      DELETE_PROJECT: "/score_calculator/v1/delete_project",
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
