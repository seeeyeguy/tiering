import logging
from pprint import pprint

from django.db import transaction, IntegrityError, DatabaseError
import reversion

from score_calculator.models.SummaryHelper import SummaryHelper
from score_calculator.models.ProposalSummaryHelper import ProposalSummaryHelper

from score_calculator.models.AsCostRange import AsCostRange
from score_calculator.models.CsCostRange import CsCostRange
from score_calculator.models.ImsCostRange import ImsCostRange
from score_calculator.models.SasCostRange import SasCostRange
from score_calculator.models.SasOiRange import SasOiRange
from score_calculator.models.SasRevenueRange import SasRevenueRange

LOGGER = logging.getLogger(__name__)


def get_weight_contract_type(project):
    """Returns the weight of contract_type."""
    weight_contract_type = SummaryHelper.objects.get(
        contract_type=project.contract_type
    ).weight

    return weight_contract_type


def get_weight_customer(project):
    """Returns the weight of customer."""
    weight_customer = SummaryHelper.objects.get(customer=project.customer).weight

    return weight_customer


def get_weight_schedule(project):
    """Returns the weight of schedule."""
    weight_schedule = SummaryHelper.objects.get(schedule=project.schedule).weight

    return weight_schedule


def get_weight_technical(project):
    """Returns the weight of technical."""
    weight_technical = SummaryHelper.objects.get(technical=project.technical).weight

    return weight_technical


def get_weight_dependency(project):
    """Returns the weight of dependency."""
    weight_dependency = SummaryHelper.objects.get(dependency=project.dependency).weight

    return weight_dependency


def get_weight_sub_k_sc(project):
    """Returns the weight of sub_k_sc."""
    weight_sub_k_sc = SummaryHelper.objects.get(
        sub_k_suppply_chain=project.sub_k_sc
    ).weight

    return weight_sub_k_sc


def get_weight_mr(project):
    """Returns the weight of mr."""
    weight_mr = SummaryHelper.objects.get(management_reserve=project.mr).weight

    return weight_mr


def get_weight_strategic(project):
    """Returns the weight of strategic."""
    weight_strategic = SummaryHelper.objects.get(strategic=project.strategic).weight

    return weight_strategic


def get_weight_proposal_contract_type(project):
    """Returns the weight of proposal_contract_type."""
    weight_proposal_contract_type = ProposalSummaryHelper.objects.get(
        proposal_contract_type=project.proposal_contract_type
    ).weight

    return weight_proposal_contract_type


def get_weight_strategic_importance(project):
    """Returns the weight of strategic_importance."""
    weight_strategic_importance = ProposalSummaryHelper.objects.get(
        strategic_importance=project.strategic_importance
    ).weight

    return weight_strategic_importance


def get_weight_program_type(project):
    """Returns the weight of program_type."""
    weight_program_type = ProposalSummaryHelper.objects.get(
        program_type=project.program_type
    ).weight

    return weight_program_type


def get_weight_solution_type(project):
    """Returns the weight of solution_type."""
    weight_solution_type = ProposalSummaryHelper.objects.get(
        solution_type=project.solution_type
    ).weight

    return weight_solution_type


def get_weight_teaming_content(project):
    """Returns the weight of teaming_content."""
    weight_teaming_content = ProposalSummaryHelper.objects.get(
        teaming_content=project.teaming_content
    ).weight

    return weight_teaming_content


def get_weight_international_domestic_comm(project):
    """Returns the weight of international_domestic_commercial."""
    weight_international_domestic_commercial = ProposalSummaryHelper.objects.get(
        international_domestic_commercial=project.international_domestic_commercial
    ).weight

    return weight_international_domestic_commercial


def get_weight_l3harris_role(project):
    """Returns the weight of l3harris_role."""
    weight_l3harris_role = ProposalSummaryHelper.objects.get(
        l3harris_role=project.l3harris_role
    ).weight

    return weight_l3harris_role


def get_weight_investment(project):
    """Returns the weight of the proposal investment."""

    direct_sales = project.direct_sales
    direct_sales = float(direct_sales)

    irad_proposal = project.irad_proposal
    irad_proposal = float(irad_proposal)

    capital_proposal = project.capital_proposal
    capital_proposal = float(capital_proposal)

    try:

        direct_sales_score = 0.5
        irad_proposal_score = 0.5
        capital_proposal_score = 0.5

        # Evaluate Direct Sales and adjust score when applicable
        if 50000 < direct_sales < 200000:
            direct_sales_score = 1
        elif 200000 < direct_sales < 1000000:
            direct_sales_score = 5
        elif direct_sales > 1000000:
            direct_sales_score = 7

        # Evaluate IRAD Proposal and adjust score when applicable
        if 500000 < irad_proposal < 5000000:
            irad_proposal_score = 1
        elif 5000000 < irad_proposal < 10000000:
            irad_proposal_score = 5
        elif irad_proposal > 10000000:
            irad_proposal_score = 7

        # Evaluate Capital Proposal and adjust score when applicable
        if 150000 < capital_proposal < 1000000:
            capital_proposal_score = 1
        elif 1000000 < capital_proposal < 2000000:
            capital_proposal_score = 5
        elif capital_proposal > 2000000:
            capital_proposal_score = 7

        investment_weight = (
            direct_sales_score * 0.25
            + irad_proposal_score * 0.25
            + capital_proposal_score * 0.5
        )
    except Exception as e:
        raise e

    return investment_weight


def round_if_not_null(project_field, ndigits):
    """"Round all floats."""
    if project_field:
        project_field = round(project_field, ndigits)
    return project_field


def empty_string_to_null(project_field):
    """"Convert empty string to null."""
    if project_field == "":
        project_field = None
    return project_field


def calculate_irad_cost_score(project):
    """Returns the irad cost score."""
    cost = project.irad_current_fy_cost

    cost = float(cost) if float(cost) < 999999 else 999998
    cost = float(cost) if float(cost) > -999999 else -999998

    try:
        if project.segment.lower() == "sas":
            score = float(
                SasCostRange.objects.filter(low__lt=cost)
                .filter(high__gte=cost)[0]
                .weight
            )
        elif project.segment.lower() == "cs":
            score = float(
                CsCostRange.objects.filter(low__lt=cost)
                .filter(high__gte=cost)[0]
                .weight
            )
        elif project.segment.lower() == "ims":
            score = float(
                ImsCostRange.objects.filter(low__lt=cost)
                .filter(high__gte=cost)[0]
                .weight
            )
        elif project.segment.lower() == "as":
            score = float(
                AsCostRange.objects.filter(low__lt=cost)
                .filter(high__gte=cost)[0]
                .weight
            )
    except Exception as e:
        raise e

    return score


def calculate_program_cost_score(project):
    """Returns the program cost score."""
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
                .weight
            )

            if oi == 0:
                oi_score = float(SasOiRange.objects.filter(low=oi)[0].weight)
            else:
                oi_score = float(
                    SasOiRange.objects.filter(low__lt=oi).filter(high__gte=oi)[0].weight
                )

        elif project.segment.lower() == "cs":
            revenue_score = float(
                SasRevenueRange.objects.filter(low__lt=revenue)
                .filter(high__gte=revenue)[0]
                .weight
            )

            oi_score = float(
                SasOiRange.objects.filter(low__lt=oi).filter(high__gte=oi)[0].weight
            )
        elif project.segment.lower() == "ims":
            revenue_score = float(
                SasRevenueRange.objects.filter(low__lt=revenue)
                .filter(high__gte=revenue)[0]
                .weight
            )

            oi_score = float(
                SasOiRange.objects.filter(low__lt=oi).filter(high__gte=oi)[0].weight
            )
        elif project.segment.lower() == "as":
            revenue_score = float(
                SasRevenueRange.objects.filter(low__lt=revenue)
                .filter(high__gte=revenue)[0]
                .weight
            )

            oi_score = float(
                SasOiRange.objects.filter(low__lt=oi).filter(high__gte=oi)[0].weight
            )
    except Exception as e:
        raise e

    return (0.6 * revenue_score) + (0.4 * oi_score)


def calculate_impact(project):
    """"Determines impact based on project type."""
    impact = 0
    if project.project_type.lower() == "irad":
        impact = calculate_irad_cost_score(project)
    elif project.project_type.lower() == "pgm":
        impact = calculate_program_cost_score(project)
    return impact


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
        elif program_value <= 25:
            e_value = 0.5
        elif program_value <= 50:
            e_value = 1.5
        elif program_value <= 100:
            e_value = 3.0
        elif program_value <= 125:
            e_value = 5.0
        elif program_value <= 150:
            e_value = 7.0
        elif program_value <= 200:
            e_value = 9.0
        elif program_value <= 300:
            e_value = 11.0
        elif program_value <= 500:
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
    project.irad_current_fy_cost = enforce_numeric(project.irad_current_fy_cost)
    project.irad_proposal = enforce_numeric(project.irad_proposal)

    LOGGER.info("Post-sanitization values")
    pprint(project.__dict__)


def project_type_info_valid(project):
    """Check fields for validity based on project type."""

    is_valid = True

    if project.project_type.lower() == "irad" and project.irad_current_fy_cost is None:
        is_valid = False
        print("Invalid 1")
    elif project.project_type.lower() == "pgm" and (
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

    # Enforce numeric values on relevant fields
    set_fields_to_numeric(project)

    # Verify we have values for all required fields for Program and/or IRAD
    if project.project_type.lower() == "pgm" or project.project_type.lower() == "irad":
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
            print("project.contract_type = %s" % str(project.contract_type))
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
            and project.teaming_content
            and project.international_domestic_commercial
            and project.sole_source
            and project.l3harris_role
            and project.strategic_beachhead
            and project.opportunity_type
            and project.direct_sales >= 0
            and project.irad_proposal >= 0
            and project.capital_proposal >= 0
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
            print("project.teaming_content = %s" % str(project.teaming_content))
            print(
                "project.international_domestic_commercial = %s"
                % str(project.international_domestic_commercial)
            )
            print("project.sole_source = %s" % str(project.sole_source))
            print("project.l3harris_role = %s" % str(project.l3harris_role))
            print("project.strategic_beachhead = %s" % str(project.strategic_beachhead))
            print("project.opportunity_type = %s" % str(project.opportunity_type))
            print("project.direct_sales = %s" % str(project.direct_sales))
            print("project.irad_proposal = %s" % str(project.irad_proposal))
            print("project.capital_proposal = %s" % str(project.capital_proposal))
    return is_valid


def calculate_risk_program_irad(project):
    """Calculate risk for programs and irad project types."""
    weight_contract_type = get_weight_contract_type(project)
    weight_customer = get_weight_customer(project)
    weight_schedule = get_weight_schedule(project)
    weight_technical = get_weight_technical(project)
    weight_dependency = get_weight_dependency(project)
    weight_sub_k_sc = get_weight_sub_k_sc(project)
    weight_mr = get_weight_mr(project)
    weight_strategic = get_weight_strategic(project)

    risk = (
        (weight_contract_type * 0.25)
        + (weight_customer * 0.03)
        + (weight_schedule * 0.05)
        + (weight_technical * 0.28)
        + (weight_dependency * 0.05)
        + (weight_sub_k_sc * 0.07)
        + (weight_mr * 0.2)
        + (weight_strategic * 0.07)
    )
    return risk


def calculate_risk_proposal(project):
    """Calculate risk for proposal project type."""
    weight_proposal_contract_type = get_weight_proposal_contract_type(project)
    weight_strategic_importance = get_weight_strategic_importance(project)
    weight_program_type = get_weight_program_type(project)
    weight_solution_type = get_weight_solution_type(project)
    weight_l3harris_role = get_weight_l3harris_role(project)

    # risk will be the combined score for Proposal
    risk = (
        (weight_proposal_contract_type * 0.15)
        + (weight_strategic_importance * 0.3)
        + (weight_program_type * 0.1)
        + (weight_solution_type * 0.15)
        + (weight_l3harris_role * 0.35)
    )
    # These are adjustments required for sole source and l3harris role fields
    if project.sole_source == "9 - Yes":
        risk = risk - 2.5

    if project.strategic_beachhead == "9 - Yes":
        risk = risk + 3

    if project.opportunity_type == "9 - Follow On / ECP":
        risk = risk - 3

    return risk


def calculate_results(project, risk, impact, e_value):
    """Determine tiering calculation results fields."""
    combined_score = 0
    tier = 0

    if project.project_type.lower() == "proposal":
        # risk for proposal is used for accumulated score
        combined_score = round(e_value + risk)
        risk = combined_score
    elif (
        project.project_type.lower() == "pgm" or project.project_type.lower() == "irad"
    ):
        combined_score = round(impact * 0.5 + risk * 0.5)

    if combined_score < 2.5:
        tier = 4
    elif 2.5 <= combined_score < 5.5:
        tier = 3
    elif 5.5 <= combined_score < 8.5:
        tier = 2
    elif combined_score >= 8.5:
        tier = 1

    project.risk = risk
    project.impact = impact
    project.combined_score = combined_score
    project.calculated_tier = tier

    # Empty string --> None
    project.proposed_tier = empty_string_to_null(project.proposed_tier)
    project.mp = empty_string_to_null(project.mp)
    project.business_unit = empty_string_to_null(project.business_unit)
    project.division = empty_string_to_null(project.division)
    project.opportunity_id = empty_string_to_null(project.opportunity_id)
    project.pa_number = empty_string_to_null(project.pa_number)

    if project.override_tier is not None and project.override_tier != "":
        project.final_tier = int(project.override_tier)
    elif project.proposed_tier is not None and project.proposed_tier != "":
        project.final_tier = int(project.proposed_tier)
    else:
        project.final_tier = tier


# On calculate_tiering function, add proposal validation and weight
# measurements
def calculate_tiering(
    project, save=False, save_as_new=False, save_without_tracking_update=False
):
    """Returns the tiering calculation."""
    is_valid = project_type_info_valid(project)

    # Initializing variables
    risk = 0
    impact = 0
    e_value = 0
    return_result = {}

    # Measurements for Program and Irad projects
    if is_valid:
        # Measurements for Program and Irad projects
        if (
            project.project_type.lower() == "pgm"
            or project.project_type.lower() == "irad"
        ):
            risk = calculate_risk_program_irad(project)
            impact = calculate_impact(project)
        # Measurements for Proposal project
        elif project.project_type.lower() == "proposal":
            e_value = calculate_proposal_estimated_program_value(project)
            risk = calculate_risk_proposal(project)

        # Cap risk and impact at 10
        impact = impact if impact <= 10 else 10
        risk = risk if risk <= 10 else 10

        calculate_results(project, risk, impact, e_value)

        # Round all floats
        project.capital_proposal = round_if_not_null(project.capital_proposal, 4)
        project.direct_sales = round_if_not_null(project.direct_sales, 4)
        project.cost_score = round_if_not_null(project.cost_score, 4)
        project.oi_score = round_if_not_null(project.oi_score, 4)
        project.rev_score = round_if_not_null(project.rev_score, 4)
        project.irad_current_fy_cost = round_if_not_null(
            project.irad_current_fy_cost, 4
        )
        project.irad_proposal = round_if_not_null(project.irad_proposal, 4)
        project.impact = round_if_not_null(project.impact, 4)
        project.risk = round_if_not_null(project.risk, 4)

        if save:
            if save_without_tracking_update:
                # This save operation should not trigger a last_edited_at/by update
                # or creation of a new revision.
                # This is to be used when the Tiering calculation changes and we
                # need to apply the new calculation to all/some rows.

                project.save_without_date_update()

            else:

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
                                print(f"Saved new project! ID is now '{project.id}'")

                            else:
                                # Allow Django to determine insert vs update itself
                                project.save()

                            reversion.set_comment(
                                "%s (%s)"
                                % (project.last_edited_at, project.last_edited_by)
                            )
                except (IntegrityError, DatabaseError, Exception) as exc:
                    LOGGER.error("The following error: %s ocurred when saving.", exc)

        return_result = {
            "id": project.id,
            "risk": project.risk,
            "impact": project.impact,
            "combined_score": project.combined_score,
            "tier": project.calculated_tier,
            "final_tier": project.final_tier,
        }

        LOGGER.info(return_result)

    else:
        print("Program was invalid!")
        return_result = {
            "id": None,
            "risk": None,
            "impact": None,
            "combined_score": None,
            "tier": None,
            "final_tier": None,
        }

    return return_result
