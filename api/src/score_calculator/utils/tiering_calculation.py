import math
from datetime import datetime

import reversion

from tiering.utils.pmo_exception import PMOException
from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.models.SummaryHelper import SummaryHelper

from score_calculator.models.AsCostRange import AsCostRange
from score_calculator.models.AsOiRange import AsOiRange
from score_calculator.models.AsRevenueRange import AsRevenueRange

from score_calculator.models.CsCostRange import CsCostRange
from score_calculator.models.CsOiRange import CsOiRange
from score_calculator.models.CsRevenueRange import CsRevenueRange

from score_calculator.models.ImsCostRange import ImsCostRange
from score_calculator.models.ImsOiRange import ImsOiRange
from score_calculator.models.ImsRevenueRange import ImsRevenueRange

from score_calculator.models.SasCostRange import SasCostRange
from score_calculator.models.SasOiRange import SasOiRange
from score_calculator.models.SasRevenueRange import SasRevenueRange


def get_weight_contract_type(project, compare_with_given=False):
    weight_contract_type = SummaryHelper.objects.get(
        contract_type=project.contract_type
    ).weight

    if compare_with_given and weight_contract_type != project.contract_type_hidden:
        raise PMOException(
            message="Derived Contract Type Weight not equal to given value: %g != %g"
            % (weight_contract_type, project.contract_type_hidden),
            status=500,
        )

    return weight_contract_type


def get_weight_customer(project, compare_with_given=False):
    weight_customer = SummaryHelper.objects.get(customer=project.customer).weight

    if compare_with_given and weight_customer != project.customer_hidden:
        raise PMOException(
            message="Derived Customer Weight not equal to given value: %g != %g"
            % (weight_customer, project.customer_hidden),
            status=500,
        )

    return weight_customer


def get_weight_schedule(project, compare_with_given=False):
    weight_schedule = SummaryHelper.objects.get(schedule=project.schedule).weight

    if compare_with_given and weight_schedule != project.schedule_hidden:
        raise PMOException(
            message="Derived Customer Weight not equal to given value: %g != %g"
            % (weight_schedule, project.schedule_hidden),
            status=500,
        )

    return weight_schedule


def get_weight_technical(project, compare_with_given=False):
    weight_technical = SummaryHelper.objects.get(technical=project.technical).weight

    if compare_with_given and weight_technical != project.technical_hidden:
        raise PMOException(
            message="Derived Customer Weight not equal to given value: %g != %g"
            % (weight_technical, project.technical_hidden),
            status=500,
        )

    return weight_technical


def get_weight_dependency(project, compare_with_given=False):
    weight_dependency = SummaryHelper.objects.get(dependency=project.dependency).weight

    if compare_with_given and weight_dependency != project.dependency_hidden:
        raise PMOException(
            message="Derived Customer Weight not equal to given value: %g != %g"
            % (weight_dependency, project.dependency_hidden),
            status=500,
        )

    return weight_dependency


def get_weight_sub_k_sc(project, compare_with_given=False):
    weight_sub_k_sc = SummaryHelper.objects.get(
        sub_k_suppply_chain=project.sub_k_sc
    ).weight

    if compare_with_given and weight_sub_k_sc != project.sub_k_sc_hidden:
        raise PMOException(
            message="Derived Customer Weight not equal to given value: %g != %g"
            % (weight_sub_k_sc, project.sub_k_sc_hidden),
            status=500,
        )

    return weight_sub_k_sc


def get_weight_mr(project, compare_with_given=False):
    weight_mr = SummaryHelper.objects.get(management_reserve=project.mr).weight

    if compare_with_given and weight_mr != project.mr_hidden:
        raise PMOException(
            message="Derived Customer Weight not equal to given value: %g != %g"
            % (weight_mr, project.mr_hidden),
            status=500,
        )

    return weight_mr


def get_weight_strategic(project, compare_with_given=False):
    weight_strategic = SummaryHelper.objects.get(strategic=project.strategic).weight

    if compare_with_given and weight_strategic != project.strategic_hidden:
        raise PMOException(
            message="Derived Customer Weight not equal to given value: %g != %g"
            % (weight_strategic, project.strategic_hidden),
            status=500,
        )

    return weight_strategic


def calculate_irad_cost_score(project, compare_with_given=False):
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
                AsCostRange.objects.filter(low__gt=cost)
                .filter(high__lte=cost)[0]
                .weight
            )
    except Exception as e:
        raise e

    if compare_with_given and score != project.fy19_cost_score:
        raise PMOException(
            message="Derived Cost Score not equal to given value: %g != %g"
            % (score, project.fy19_cost_score),
            status=500,
        )

    return score


def calculate_program_cost_score(project, compare_with_given=False):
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

    if compare_with_given and revenue_score != project.fy19_rev_score:
        print(
            "Derived Revenue Score not equal to given value: %g != %g"
            % (revenue_score, project.fy19_rev_score)
        )
        print("\tProgram: %s" % project)
        print("\tSegment: %s" % project.segment)
        print("\tRevenue: %s" % revenue)
        print("\tOI: %s" % oi)

        raise PMOException(
            message="Derived Revenue Score not equal to given value: %g != %g"
            % (revenue_score, project.fy19_rev_score),
            status=500,
        )

    if compare_with_given and oi_score != project.fy19_oi_score:
        print(
            "Derived OI Score not equal to given value: %g != %g"
            % (oi_score, project.fy19_oi_score)
        )
        print("\tProgram: %s" % project)
        print("\tSegment: %s" % project.segment)
        print("\tRevenue: %s" % revenue)
        print("\tOI: %s" % oi)

        raise PMOException(
            message="Derived OI Score not equal to given value: %g != %g"
            % (oi_score, project.fy19_oi_score),
            status=500,
        )

    return (0.6 * revenue_score) + (0.4 * oi_score)


def calculate_tiering(project, save=False):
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

    # Verify we have values for all required fields
    if not (
        project.proj_description
        and project.contract_type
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
        print("Invalid 3")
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

    if is_valid:
        weight_contract_type = get_weight_contract_type(project)
        weight_customer = get_weight_customer(project)
        weight_schedule = get_weight_schedule(project)
        weight_technical = get_weight_technical(project)
        weight_dependency = get_weight_dependency(project)
        weight_sub_k_sc = get_weight_sub_k_sc(project)
        weight_mr = get_weight_mr(project)
        weight_strategic = get_weight_strategic(project)

        if project.project_type.lower() == "irad":
            impact = calculate_irad_cost_score(project)
        elif project.project_type.lower() == "pgm":
            impact = calculate_program_cost_score(project)

        # impact = impact if impact <= 10 else 10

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

        combined_score = round(impact * 0.5 + risk * 0.5)
        tier = 0

        if 0 <= combined_score and combined_score < 3:
            tier = 4
        elif 3 <= combined_score and combined_score < 5:
            tier = 3
        elif 5 <= combined_score and combined_score < 8:
            tier = 2
        elif combined_score >= 8:
            tier = 1

        project.risk = risk
        project.impact = impact
        project.combined_score = combined_score
        project.calculated_tier = tier

        # Empty string --> None
        if project.proposed_tier is "":
            project.proposed_tier = None

        if project.mp is "":
            project.mp = None

        if project.division is "":
            project.division = None

        if project.opportunity_id is "":
            project.opportunity_id = None

        if project.pa_number is "":
            project.pa_number = None

        if (
            project.override_tier is not None
            and project.override_tier is not ""
            and int(project.calculated_tier) != int(project.override_tier)
        ):
            project.final_tier = int(project.override_tier)
        elif (
            project.proposed_tier is not None
            and project.proposed_tier is not ""
            and int(project.calculated_tier) != int(project.proposed_tier)
        ):
            project.final_tier = int(project.proposed_tier)
        else:
            project.final_tier = tier

        if save:
            # Sanitize any reamaining data issues
            if project.irad_current_fy_cost is "" or (
                project.irad_current_fy_cost is not None
                and math.isnan(project.irad_current_fy_cost)
            ):
                project.irad_current_fy_cost = None
            if project.annual_revenue_in_millions is "" or (
                project.annual_revenue_in_millions
                and math.isnan(project.annual_revenue_in_millions)
            ):
                project.annual_revenue_in_millions = None

            # AOIAGMIM is currently String, ToDo: Make it Float
            if project.annual_oi_annual_gross_margin_in_millions is "":
                project.annual_oi_annual_gross_margin_in_millions = None

            # Save using django-reversion revision block
            # See following for more information: https://django-reversion.readthedocs.io/en/stable/api.html
            with reversion.create_revision():
                project.save()

                reversion.set_comment(
                    "Project edited by user '%s' at %s."
                    % (project.last_edited_by, project.last_edited_at)
                )

        return {
            "risk": project.risk,
            "impact": project.impact,
            "combined_score": combined_score,
            "tier": project.calculated_tier,
            "final_tier": project.final_tier,
        }
    else:
        print("Program was invalid!")

    return {
        "risk": None,
        "impact": None,
        "combined_score": None,
        "tier": None,
        "final_tier": None,
    }
