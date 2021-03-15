import logging

from django.db import connection, transaction, IntegrityError, DatabaseError

LOGGER = logging.getLogger(__name__)

TABLEAU_TIERING_VIEW_SQL_QUERY = """
        CREATE OR ALTER VIEW tiering_all_columns_static_view AS
        SELECT opportunity_id as CRM_ID
            ,pa_number as PA_ID
            ,proj_description as PROJECT_NAME
            ,segment
            ,sector
            ,division
            ,mp as MAJOR_PROJECT
            ,contracts_manager as CONTRACTS_MANAGER
            ,contracts_manager_email as CONTRACTS_MANAGER_EMAIL
            ,program_manager AS PROGRAM_MANAGER
            ,program_manager_email AS PROGRAM_MANAGER_EMAIL
            ,finance_manager AS FINANCE_MANAGER
            ,finance_manager_email AS FINANCE_MANAGER_EMAIL
            ,contract_value AS CONTRACT_VALUE
            ,start_date AS START_DATE
            ,end_date AS END_DATE
            ,annual_revenue_in_millions as ANNUAL_REVENUE
            ,rev_score as ANNUAL_REVENUE_SCORE
            ,annual_oi_annual_gross_margin_in_millions as ANNUAL_OPERATING_INCOME
            ,oi_score as ANNUAL_OPERATING_INCOME_SCORE
            ,contract_type as CONTRACT_TYPE_TEXT
            ,customer as CUSTOMER_TEXT
            ,schedule as SCHEDULE_TEXT
            ,technical as TECHNICAL_TEXT
            ,dependency as DEPENDENCY_TEXT
            ,sub_k_sc as SUB_TEXT
            ,mr as MR_TEXT
            ,strategic as STRATEGIC_TEXT
            ,l3harris_role as L3HARRIS_ROLE_TEXT
            ,sole_source as SOLE_SOURCE_TEXT
            ,direct_sales as DS_BP
            ,irad_proposal as IRAD_PROPOSAL
            ,capital_proposal as CAPITAL_PROPOSAL
            ,impact as IMPACT
            ,risk as RISK
            ,combined_score as COMBINED_SCORE
            ,calculated_tier as CALCULATED_TIER
            ,proposed_tier as PROPOSED_TIER
            ,proposed_tier_justification as  PROPOSED_TIER_JUSTIFICATION
            ,override_tier as OVERRIDE_TIER
            ,final_tier as FINAL_TIER
            ,project_type as PROJECT_TYPE
            ,irad_current_fy_cost as IRAD_COST
            ,cost_score as IRAD_SCORE
            ,is_active as IS_ACTIVE
            ,last_edited_by as LAST_EDITED_BY
            ,last_edited_at as LAST_EDITED_AT
            , CASE
                WHEN final_tier IS NOT NULL THEN 1
                WHEN final_tier IS NULL THEN 0
            END AS HAS_BEEN_TIERED
        FROM tiering_projects_all_columns
    """


def run():
    """ Script to create/update the Tableau Tiering database view."""
    try:
        with transaction.atomic():

            cursor = connection.cursor()

            # Create/update the Tableau Tiering view
            cursor.execute(TABLEAU_TIERING_VIEW_SQL_QUERY)

            # Fetch from the view to verify that it exists.
            cursor.execute("SELECT PA_ID FROM tiering_all_columns_static_view")
            fetch_results = cursor.fetchall()

            if len(fetch_results) <= 0:
                raise DatabaseError("The Tableau Tiering view was not created/updated.")

        LOGGER.info("Tableau Tiering view was succesfully create/updated.")

    except (IntegrityError, DatabaseError, Exception) as exc:
        LOGGER.info(
            """
                    An error ocurred while creating/updating
                    the tiering tableau view: %s""",
            exc,
        )
