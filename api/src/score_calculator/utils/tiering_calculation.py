import logging
from pprint import pprint
from django.db import transaction, IntegrityError, DatabaseError
from dateutil import parser

import reversion

from score_calculator.models.SummaryHelper import SummaryHelper
from score_calculator.models.ProposalSummaryHelper import ProposalSummaryHelper

from score_calculator.models.AsOiRange import AsOiRange
from score_calculator.models.AsRevenueRange import AsRevenueRange
from score_calculator.models.CsOiRange import CsOiRange
from score_calculator.models.CsRevenueRange import CsRevenueRange
from score_calculator.models.ImsOiRange import ImsOiRange
from score_calculator.models.ImsRevenueRange import ImsRevenueRange
from score_calculator.models.SasOiRange import SasOiRange
from score_calculator.models.SasRevenueRange import SasRevenueRange

# Commenting this out because CRM is guaranteed to fail after updating to Django 4.
# from tiering.utils.crm_utils import get_crm_email
from tiering.utils.pmeo_utils import get_pmeo_emails
from tiering.settings import ENV

LOGGER = logging.getLogger(__name__)
ETR_NUMBER_BASE = 10000


def get_score_contract_type(project):
    """Returns the score of contract_type."""
    score_contract_type = SummaryHelper.objects.get(
        contract_type=project.contract_type
    ).score

    return score_contract_type


def get_score_customer(project):
    """Returns the score of customer."""
    score_customer = SummaryHelper.objects.get(customer=project.customer).score

    return score_customer


def get_score_schedule(project):
    """Returns the score of schedule."""
    score_schedule = SummaryHelper.objects.get(schedule=project.schedule).score

    return score_schedule


def get_score_technical(project):
    """Returns the score of technical."""
    score_technical = SummaryHelper.objects.get(technical=project.technical).score

    return score_technical


def get_score_dependency(project):
    """Returns the score of dependency."""
    score_dependency = SummaryHelper.objects.get(dependency=project.dependency).score

    return score_dependency


def get_score_sub_k_sc(project):
    """Returns the score of sub_k_sc."""
    score_sub_k_sc = SummaryHelper.objects.get(
        sub_k_suppply_chain=project.sub_k_sc
    ).score

    return score_sub_k_sc


def get_score_mr(project):
    """Returns the score of mr."""
    score_mr = SummaryHelper.objects.get(management_reserve=project.mr).score

    return score_mr


def get_score_strategic(project):
    """Returns the score of strategic."""
    score_strategic = SummaryHelper.objects.get(strategic=project.strategic).score

    return score_strategic


def get_score_proposal_contract_type(project):
    """Returns the score of proposal_contract_type."""
    score_proposal_contract_type = ProposalSummaryHelper.objects.get(
        proposal_contract_type=project.proposal_contract_type
    ).score

    return score_proposal_contract_type


def get_score_strategic_importance(project):
    """Returns the score of strategic_importance."""
    score_strategic_importance = ProposalSummaryHelper.objects.get(
        strategic_importance=project.strategic_importance
    ).score

    return score_strategic_importance


def get_score_program_type(project):
    """Returns the score of program_type."""
    score_program_type = ProposalSummaryHelper.objects.get(
        program_type=project.program_type
    ).score

    return score_program_type


def get_score_solution_type(project):
    """Returns the score of solution_type."""
    score_solution_type = ProposalSummaryHelper.objects.get(
        solution_type=project.solution_type
    ).score

    return score_solution_type


def get_score_l3harris_role(project):
    """Returns the score of l3harris_role."""
    score_l3harris_role = ProposalSummaryHelper.objects.get(
        l3harris_role=project.l3harris_role
    ).score

    return score_l3harris_role


def round_if_not_null(project_field, ndigits):
    """ "Round all floats."""
    if project_field:
        project_field = round(project_field, ndigits)
    return project_field


def empty_string_to_null(project_field):
    """ "Convert empty string to null."""
    if project_field == "":
        project_field = None
    return project_field


def calculate_program_impact_score(project):
    """Returns the program impact score."""
    revenue = project.annual_revenue_in_millions
    oi = project.annual_oi_annual_gross_margin_in_millions

    revenue = float(revenue) if float(revenue) < 999999 else 999998
    revenue = float(revenue) if float(revenue) > -999999 else -999998

    oi = float(oi) if float(oi) < 999999 else 999998
    oi = float(oi) if float(oi) > -999999 else -999998

    try:
        if project.segment.lower() == "sas":
            revenue_score = float(
                SasRevenueRange.objects.filter(low__lt=revenue)
                .filter(high__gte=revenue)[0]
                .score
            )

            if oi == 0:
                oi_score = float(SasOiRange.objects.filter(low=oi)[0].score)
            else:
                oi_score = float(
                    SasOiRange.objects.filter(low__lt=oi).filter(high__gte=oi)[0].score
                )

        elif project.segment.lower() == "cs":
            revenue_score = float(
                CsRevenueRange.objects.filter(low__lt=revenue)
                .filter(high__gte=revenue)[0]
                .score
            )

            oi_score = float(
                CsOiRange.objects.filter(low__lt=oi).filter(high__gte=oi)[0].score
            )
        elif project.segment.lower() == "ims":
            revenue_score = float(
                ImsRevenueRange.objects.filter(low__lt=revenue)
                .filter(high__gte=revenue)[0]
                .score
            )

            oi_score = float(
                ImsOiRange.objects.filter(low__lt=oi).filter(high__gte=oi)[0].score
            )
        elif project.segment.lower() == "as":
            revenue_score = float(
                AsRevenueRange.objects.filter(low__lt=revenue)
                .filter(high__gte=revenue)[0]
                .score
            )

            oi_score = float(
                AsOiRange.objects.filter(low__lt=oi).filter(high__gte=oi)[0].score
            )
    except Exception as e:
        raise e

    return (0.6 * revenue_score) + (0.4 * oi_score)


def calculate_proposal_estimated_program_value(project):
    """Returns the proposal estimated program value."""
    # The proposal program value set equal to the annual revenue belonging to a program
    program_value = project.annual_revenue_in_millions

    program_value = float(program_value) if float(program_value) < 999999 else 999998
    program_value = float(program_value) if float(program_value) > -999999 else -999998

    try:
        # e_value is the estimated program value as per proposal calculation
        # requirements (in millions)
        e_value = 0.01

        if 1 < program_value <= 5:
            e_value = 0.25
        elif 5 < program_value <= 25:
            e_value = 0.5
        elif 25 < program_value <= 50:
            e_value = 1.5
        elif 50 < program_value <= 100:
            e_value = 3.0
        elif 100 < program_value <= 125:
            e_value = 5.0
        elif 125 < program_value <= 150:
            e_value = 7.0
        elif 150 < program_value <= 200:
            e_value = 9.0
        elif 200 < program_value <= 300:
            e_value = 11.0
        elif 300 < program_value <= 500:
            e_value = 13.0
        elif program_value > 500:
            e_value = 15.0

    except Exception as e:
        raise e

    # Apply weight of 0.3
    return e_value * 0.3


def enforce_numeric(value):
    """Ensure provided value is Numeric."""
    # Case not number, return None
    if value in [None, "", "NaN"]:
        return None

    # Else attempt to coerce to float
    try:
        value = float(value)
        return value
    except ValueError:
        LOGGER.exception("Provided value %s cannot be cast to numeric", str(value))
        return None


def set_fields_to_numeric(project):
    """Enforce numeric values on relevant fields."""
    project.annual_oi_annual_gross_margin_in_millions = enforce_numeric(
        project.annual_oi_annual_gross_margin_in_millions
    )
    project.annual_revenue_in_millions = enforce_numeric(
        project.annual_revenue_in_millions
    )
    project.contract_value = enforce_numeric(project.contract_value)
    project.capital_proposal = enforce_numeric(project.capital_proposal)
    project.direct_sales = enforce_numeric(project.direct_sales)
    project.cost_score = enforce_numeric(project.cost_score)
    project.oi_score = enforce_numeric(project.oi_score)
    project.rev_score = enforce_numeric(project.rev_score)

    LOGGER.info("Post-sanitization values")
    pprint(project.__dict__)


def project_type_info_valid(project):
    """Check fields for validity based on project type."""

    is_valid = True

    if project.project_type.lower() == "pgm" and (
        project.annual_revenue_in_millions is None
        or project.annual_oi_annual_gross_margin_in_millions is None
    ):
        is_valid = False
        print("Invalid 2")
    elif project.project_type.lower() == "proposal" and (
        project.annual_revenue_in_millions is None
    ):
        is_valid = False
        print("Invalid 3")

    # Verify we have values for all required fields for Program.
    if project.project_type.lower() == "pgm":
        if not (
            project.contract_type
            and project.customer
            and project.schedule
            and project.technical
            and project.dependency
            and project.sub_k_sc
            and project.mr
            and project.strategic
            and project.segment
        ):
            is_valid = False
            print("Invalid 4")
            print("project.proj_description = %s" % str(project.proj_description))
            print("project.customer = %s" % str(project.customer))
            print("project.schedule = %s" % str(project.schedule))
            print("project.technical = %s" % str(project.technical))
            print("project.dependency = %s" % str(project.dependency))
            print("project.sub_k_sc = %s" % str(project.sub_k_sc))
            print("project.mr = %s" % str(project.mr))
            print("project.strategic = %s" % str(project.strategic))
            print("project.segment = %s" % str(project.segment))

    # Verify we have values for required fields for Proposal
    elif project.project_type.lower() == "proposal":
        if not (
            project.proposal_contract_type
            and project.strategic_importance
            and project.program_type
            and project.solution_type
            and project.sole_source
            and project.l3harris_role
            and project.strategic_beachhead
            and project.opportunity_type
        ):
            is_valid = False
            print("Invalid 5")
            print("project.proj_description = %s" % str(project.proj_description))
            print(
                "project.proposal_contract_type = %s"
                % str(project.proposal_contract_type)
            )
            print(
                "project.strategic_importance = %s" % str(project.strategic_importance)
            )
            print("project.program_type = %s" % str(project.program_type))
            print("project.solution_type = %s" % str(project.solution_type))
            print("project.sole_source = %s" % str(project.sole_source))
            print("project.l3harris_role = %s" % str(project.l3harris_role))
            print("project.strategic_beachhead = %s" % str(project.strategic_beachhead))
            print("project.opportunity_type = %s" % str(project.opportunity_type))
    return is_valid


def calculate_risk_program(project):
    """Calculate risk for programs project type."""
    score_contract_type = get_score_contract_type(project)
    score_customer = get_score_customer(project)
    score_schedule = get_score_schedule(project)
    score_technical = get_score_technical(project)
    score_dependency = get_score_dependency(project)
    score_sub_k_sc = get_score_sub_k_sc(project)
    score_mr = get_score_mr(project)
    score_strategic = get_score_strategic(project)

    risk = (
        (score_contract_type * 0.25)
        + (score_customer * 0.03)
        + (score_schedule * 0.05)
        + (score_technical * 0.28)
        + (score_dependency * 0.05)
        + (score_sub_k_sc * 0.07)
        + (score_mr * 0.2)
        + (score_strategic * 0.07)
    )
    return risk


def calculate_risk_proposal(project):
    """Calculate risk for proposal project type."""
    score_proposal_contract_type = get_score_proposal_contract_type(project)
    score_strategic_importance = get_score_strategic_importance(project)
    score_program_type = get_score_program_type(project)
    score_solution_type = get_score_solution_type(project)
    score_l3harris_role = get_score_l3harris_role(project)

    # risk will be the combined score for Proposal
    risk = (
        (score_proposal_contract_type * 0.15)
        + (score_strategic_importance * 0.3)
        + (score_program_type * 0.1)
        + (score_solution_type * 0.15)
        + (score_l3harris_role * 0.35)
    )
    # These are adjustments required for sole source and l3harris role fields
    if project.sole_source == "9 - Yes":
        risk = risk - 2.5

    if project.strategic_beachhead == "9 - Yes":
        risk = risk + 3

    if project.opportunity_type == "9 - Follow On / ECP":
        risk = risk - 3

    return risk


def get_tier_proposal(combined_score):
    """Get associated tier based on combined score for Proposals."""
    tier = 0
    if combined_score < 3.1:
        tier = 4
    elif 3.1 <= combined_score < 6.5:
        tier = 3
    elif 6.5 <= combined_score < 8.49:
        tier = 2
    elif combined_score >= 8.49:
        tier = 1
    return tier


def get_tier_program(combined_score):
    """Get associated tier based on combined score for Programs."""
    tier = 0
    if combined_score < 3:
        tier = 4
    elif 3 <= combined_score < 5:
        tier = 3
    elif 5 <= combined_score < 8:
        tier = 2
    elif combined_score >= 8:
        tier = 1
    return tier


def calculate_results(project, risk, impact, e_value):
    """Determine tiering calculation results fields."""
    combined_score = 0
    tier = 0

    if project.project_type.lower() == "proposal":
        # risk for proposal is used for accumulated score
        combined_score = e_value + risk
        tier = get_tier_proposal(combined_score)
    elif project.project_type.lower() == "pgm":
        combined_score = round(impact * 0.5 + risk * 0.5)
        tier = get_tier_program(combined_score)

    risk = round_if_not_null(risk, 4)
    impact = round_if_not_null(impact, 4)

    return {
        "risk": risk,
        "impact": impact,
        "combined_score": combined_score,
        "calculated_tier": tier,
    }


def get_final_tier(project, calculated_tier, auto_tier):
    """Determine final tier based on tier prioritization."""

    if project.override_tier:
        return int(project.override_tier)
    if project.proposed_tier:
        return int(project.proposed_tier)
    if calculated_tier:
        return calculated_tier

    return auto_tier


# On calculate_tiering function, add proposal validation and weight
# measurements
def calculate_tiering(project):
    """Returns the tiering calculation."""
    is_valid = project_type_info_valid(project)

    # Initializing variables
    risk = 0
    impact = 0
    e_value = 0
    auto_tier = None
    final_tier = None
    return_result = {}

    # Parse these strings so they can be treated as datetimes for
    # calculating auto tier.
    if project.start_date and isinstance(project.start_date, str):
        project.start_date = parser.parse(project.start_date)
    if project.end_date and isinstance(project.end_date, str):
        project.end_date = parser.parse(project.end_date)

    # Calculate auto-tier value only if project is Program.
    if project.project_type.lower() == "pgm":
        auto_tier = calculate_auto_tier(
            project.contract_type,
            project.contract_value,
            project.start_date,
            project.end_date,
        )

    # Measurements for Program projects
    if is_valid:
        # Measurements for Program projects
        if project.project_type.lower() == "pgm":
            risk = calculate_risk_program(project)
            impact = calculate_program_impact_score(project)
        # Measurements for Proposal project
        else:
            e_value = calculate_proposal_estimated_program_value(project)
            risk = calculate_risk_proposal(project)

        # Cap risk and impact at 10
        impact = impact if impact <= 10 else 10
        risk = risk if risk <= 10 else 10

        results = calculate_results(project, risk, impact, e_value)

        final_tier = get_final_tier(project, results["calculated_tier"], auto_tier)

        return_result = {
            "id": project.id,
            "risk": results["risk"],
            "impact": results["impact"],
            "combined_score": results["combined_score"],
            "calculated_tier": results["calculated_tier"],
            "final_tier": final_tier,
            "auto_tier": auto_tier,
        }

    else:
        LOGGER.info("Not enough data to calculate tier, using auto tier.")
        if project.project_type.lower() == "pgm":
            final_tier = get_final_tier(project, None, auto_tier)
            return_result = {
                "id": None,
                "risk": None,
                "impact": None,
                "combined_score": None,
                "calculated_tier": None,
                "final_tier": final_tier,
                "auto_tier": auto_tier,
            }
        else:
            return_result = {
                "id": None,
                "risk": None,
                "impact": None,
                "combined_score": None,
                "calculated_tier": None,
                "final_tier": None,
                "auto_tier": None,
            }

    return return_result


def save_tiering(project, save_as_new=False, save_without_tracking_update=False):
    """
    Saves changes to current project.

    Accepts:
        * project: ProjectTable instance containing project data
        * save_as_new: bool
        * save_without_tracking_update: bool

    Returns:
        * id: int
        * final_tier: int
    """

    # Enforce numeric values on relevant fields
    set_fields_to_numeric(project)

    # Empty string --> None
    project.proposed_tier = empty_string_to_null(project.proposed_tier)
    project.mp = empty_string_to_null(project.mp)
    project.business_unit = empty_string_to_null(project.business_unit)
    project.division = empty_string_to_null(project.division)
    project.opportunity_id = empty_string_to_null(project.opportunity_id)
    project.pa_number = empty_string_to_null(project.pa_number)

    # Round all floats
    project.capital_proposal = round_if_not_null(project.capital_proposal, 4)
    project.direct_sales = round_if_not_null(project.direct_sales, 4)
    project.cost_score = round_if_not_null(project.cost_score, 4)
    project.oi_score = round_if_not_null(project.oi_score, 4)
    project.rev_score = round_if_not_null(project.rev_score, 4)
    project.impact = round_if_not_null(project.impact, 4)
    project.risk = round_if_not_null(project.risk, 4)

    # Parse these strings so they can be treated as datetimes for Django save()
    if project.start_date and isinstance(project.start_date, str):
        project.start_date = parser.parse(project.start_date)
    if project.end_date and isinstance(project.end_date, str):
        project.end_date = parser.parse(project.end_date)

    if project.project_type.lower() == "pgm" and ENV != "test":
        pmeo_emails = get_pmeo_emails(str(project.pa_number))
        project.program_manager_email = pmeo_emails["pm_email"]
        project.contracts_manager_email = pmeo_emails["cm_email"]
        project.finance_manager_email = pmeo_emails["fm_email"]

    elif project.project_type.lower() == "proposal" and ENV != "test":
        # Commenting this out because CRM is guaranteed to fail after updating
        # to Django 4.
        # crm_email = get_crm_email(str(project.opportunity_id))
        # project.bd_manager_email = crm_email
        project.bd_manager_email = ""

    # Set final tier based on tier priority.
    project.final_tier = get_final_tier(
        project, project.calculated_tier, project.auto_tier
    )

    if save_without_tracking_update:
        # This save operation should not trigger a last_edited_at/by update
        # or creation of a new revision.
        # This is to be used when the Tiering calculation changes and we
        # need to apply the new calculation to all/some rows.

        project.save_without_date_update()

    else:
        save_project(project, save_as_new)

    return {"id": project.id, "final_tier": project.final_tier}


def calculate_contract_score(average_annual_contract_value):
    """Returns the contract score value."""

    score = 0

    try:

        if 0 <= average_annual_contract_value < 1000000:
            score = 0.00
        elif 1000000 <= average_annual_contract_value < 5000000:
            score = 0.25
        elif 5000000 <= average_annual_contract_value < 8000000:
            score = 0.50
        elif 8000000 <= average_annual_contract_value < 12000000:
            score = 1.50
        elif 12000000 <= average_annual_contract_value < 17000000:
            score = 3.00
        elif 17000000 <= average_annual_contract_value < 18000000:
            score = 5.00
        elif 18000000 <= average_annual_contract_value < 20000000:
            score = 7.00
        elif 20000000 <= average_annual_contract_value < 25000000:
            score = 9.00
        elif 25000000 <= average_annual_contract_value < 30000000:
            score = 12.00
        elif 30000000 <= average_annual_contract_value < 50000000:
            score = 13.50
        elif average_annual_contract_value >= 50000000:
            score = 15.00

    except Exception as e:
        raise e

    return score


def calculate_contract_type_score(contract_type):
    """Returns the contract type score value."""

    score = 0

    try:

        if contract_type == "0 - T&M":
            score = 0.00
        elif contract_type == "1 - T&M":
            score = 0.25
        elif contract_type == "2 - T&M":
            score = 0.50
        elif contract_type == "3 - CPFF":
            score = 1.50
        elif contract_type == "4 - CPFF":
            score = 3.00
        elif contract_type == "5 - CPIF/CPAF":
            score = 5.00
        elif contract_type == "6 - CPIF/CPAF":
            score = 7.00
        elif contract_type == "7 - CPIF/CPAF":
            score = 9.00
        elif contract_type == "8 - Fixed Price":
            score = 12.00
        elif contract_type == "9 - Fixed Price (or IRAD)":
            score = 13.50
        elif contract_type == "10 - Fixed Price":
            score = 15.00

    except Exception as e:
        raise e

    return score


def map_auto_tier_score_to_tier(score):
    """Maps auto-tier score to auto-tier value."""
    auto_tier = 0

    if score < 3:
        auto_tier = 4
    elif 3 <= score < 5:
        auto_tier = 3
    elif 5 <= score < 8:
        auto_tier = 2
    else:
        auto_tier = 1

    return auto_tier


def calculate_auto_tier(contract_type, contract_value, start_date, end_date):
    """Calculate the auto-tier value for the given project."""

    # Calculate auto-tier value only if we have the required information.
    if contract_value and start_date and end_date:

        # Initialize variables.
        auto_tier = 0
        auto_tier_score = 0

        # Calculate average annual contract value.
        date_difference_in_days = (end_date - start_date).days

        if date_difference_in_days == 0:
            average_annual_contract_value = 0
        else:
            average_annual_contract_value = float(contract_value) / float(
                (date_difference_in_days) / 365
            )

        # Calculate contract score.
        contract_score = calculate_contract_score(average_annual_contract_value)

        if contract_type:

            LOGGER.debug("Calculating auto-tier value with contract type.")

            # Declare weights found during the investigations done in
            # PMO-333, 1204, 1227, and 1271.
            w1 = 0.78
            w2 = 0.22

            # Calculate contract type score.
            contract_type_score = calculate_contract_type_score(contract_type)

            # Equation to calculate auto-tier score with contract type.
            auto_tier_score = w1 * contract_score + w2 * contract_type_score

        else:

            LOGGER.debug("Calculating auto-tier value without contract type.")

            # Equation to calculate auto-tier score without contract type.
            auto_tier_score = contract_score

        # Map auto-tier score to auto-tier value.
        auto_tier = map_auto_tier_score_to_tier(auto_tier_score)

        return auto_tier

    LOGGER.debug("Not enough information to calculate auto-tier value.")
    return None


def save_project(project, save_as_new=False, is_enterprise=False):
    """
    Given a project or enterprise record, save it to the ProjectTable or
    EnterpriseTiering database.

    Params:
        * project (ProjectTable/EnterpriseTiering object): Instance of a
          project or enterprise record to save.
        * save_as_new: (bool): Default false, determines whether to save a new
          project/record to database or save an existing project/record.
        * is_enterprise (bool): Default false, determines whether or not the current
          save is for an Enterprise Record. If it is, then generate an ETR Number and
          set ETR comments instead of project comments.
    """
    try:
        with transaction.atomic():
            # Save using django-reversion revision block
            # See following for more information:
            # https://django-reversion.readthedocs.io/en/stable/api.html
            with reversion.create_revision():
                if save_as_new:
                    # Force Django to perform an Insert
                    # rather than an update
                    project.save(force_insert=True)
                    if is_enterprise:
                        new_etr_number = ETR_NUMBER_BASE + project.id
                        project.etr_number = f"ER{new_etr_number}"
                        project.save()
                    print(f"Saved new project! ID is now '{project.id}'")

                else:
                    # Allow Django to determine insert vs update itself
                    project.save()

                if is_enterprise:
                    reversion.set_comment(
                        "%s (%s)"
                        % (project.etr_last_edited_at, project.etr_last_edited_by)
                    )
                else:
                    reversion.set_comment(
                        "%s (%s)" % (project.last_edited_at, project.last_edited_by)
                    )

    except (IntegrityError, DatabaseError, Exception) as exc:
        LOGGER.error("The following error: %s ocurred when saving.", exc)


def set_calculation_results(project, calculation_results):
    """
    Sets the calculation results of the current project.
    This should be run after the calculate_tiering() function.

    Accepts:
        * project: ProjectTable instance containing project data
        * calculation_results: dict {
              id: int,
              risk: float,
              impact: float,
              combined_score: float,
              calculated_tier: int,
              final_tier: int,
              auto_tier: int,
          }

    Returns:
        * project: ProjectTable instance with updated calculation results
    """

    project.risk = calculation_results["risk"]
    project.impact = calculation_results["impact"]
    project.combined_score = calculation_results["combined_score"]
    project.calculated_tier = calculation_results["calculated_tier"]
    project.final_tier = calculation_results["final_tier"]
    project.auto_tier = calculation_results["auto_tier"]

    return project
