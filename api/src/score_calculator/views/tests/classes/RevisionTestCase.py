from rest_framework.test import APITestCase

from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.tiering_calculation import calculate_tiering, save_tiering


class RevisionTestCase(APITestCase):
    """ Test the Fetch endpoints """

    fixtures = [
        "score_calculator/views/tests/fixtures/projects.json",
        "score_calculator/models/fixtures/AsCostRange.json",
        "score_calculator/models/fixtures/AsOiRange.json",
        "score_calculator/models/fixtures/AsRevenueRange.json",
        "score_calculator/models/fixtures/CsCostRange.json",
        "score_calculator/models/fixtures/CsOiRange.json",
        "score_calculator/models/fixtures/CsRevenueRange.json",
        "score_calculator/models/fixtures/ImsCostRange.json",
        "score_calculator/models/fixtures/ImsOiRange.json",
        "score_calculator/models/fixtures/ImsRevenueRange.json",
        "score_calculator/models/fixtures/SasCostRange.json",
        "score_calculator/models/fixtures/SasOiRange.json",
        "score_calculator/models/fixtures/SasRevenueRange.json",
        "score_calculator/models/fixtures/SummaryHelper.json",
    ]

    # pylint: disable=R0201, too-many-statements # Method could be a function (no-self-use)
    def setUp(self):
        """ Overload of 'init' method to generate fixture data """
        project_alexandria = ProjectTable.objects.get(proj_description="Alexandria")
        project_eidolon = ProjectTable.objects.get(proj_description="Eidolon")
        project_legend = ProjectTable.objects.get(proj_description="Legend")

        project_alexandria.annual_revenue_in_millions += 4
        project_alexandria.annual_oi_annual_gross_margin_in_millions -= 2

        project_eidolon.annual_revenue_in_millions += 3
        project_eidolon.annual_oi_annual_gross_margin_in_millions += 2

        project_legend.annual_revenue_in_millions = 0
        project_legend.annual_oi_annual_gross_margin_in_millions = 0

        project_antares = ProjectTable(
            last_edited_at="2020-01-01T00:00:00.000Z",
            last_edited_by="PIM Automated Ingest",
            is_active=True,
            is_active_locked=False,
            opportunity_id=None,
            contract_number=None,
            pa_number="4NTR",
            proj_description="Antares",
            segment="SAS",
            sector="Space Systems",
            division="ISR South",
            contracts_manager="Not Specified",
            contracts_manager_email=None,
            finance_manager="Not Specified",
            finance_manager_email=None,
            program_manager="Not Specified",
            program_manager_email=None,
            contract_value=200000.00,
            start_date=None,
            end_date=None,
            mp=None,
            project_type="Pgm",
            cost_score=0.0,
            annual_revenue_in_millions=43.185,
            rev_score=0.25,
            annual_oi_annual_gross_margin_in_millions=4.409,
            oi_score=0.0,
            contract_type="6 - CPIF/CPAF",
            customer="9 - Very Difficult",
            schedule="4 - Adequate Slack",
            technical="4 - Proven but Little Harris Experience",
            dependency="4 - Some",
            sub_k_sc="1 - No Concerns",
            mr="6 - Little MR",
            strategic="6 - Important",
            impact=0.15,
            risk=5.20354,
            combined_score=3,
            calculated_tier=3,
            proposed_tier=3,
            final_tier=3,
        )

        antares_results = calculate_tiering(project_antares)
        project_antares.risk = antares_results["risk"]
        project_antares.impact = antares_results["impact"]
        project_antares.combined_score = antares_results["combined_score"]
        project_antares.calculated_tier = antares_results["calculated_tier"]
        project_antares.final_tier = antares_results["final_tier"]
        project_antares.auto_tier = antares_results["auto_tier"]
        save_tiering(project_antares)

        alexandria_results = calculate_tiering(project_alexandria)
        project_alexandria.risk = alexandria_results["risk"]
        project_alexandria.impact = alexandria_results["impact"]
        project_alexandria.combined_score = alexandria_results["combined_score"]
        project_alexandria.calculated_tier = alexandria_results["calculated_tier"]
        project_alexandria.final_tier = alexandria_results["final_tier"]
        project_alexandria.auto_tier = alexandria_results["auto_tier"]
        save_tiering(project_alexandria)

        eidolon_results = calculate_tiering(project_eidolon)
        project_eidolon.risk = eidolon_results["risk"]
        project_eidolon.impact = eidolon_results["impact"]
        project_eidolon.combined_score = eidolon_results["combined_score"]
        project_eidolon.calculated_tier = eidolon_results["calculated_tier"]
        project_eidolon.final_tier = eidolon_results["final_tier"]
        project_eidolon.auto_tier = eidolon_results["auto_tier"]
        save_tiering(project_eidolon)

        legend_results = calculate_tiering(project_legend)
        project_legend.risk = legend_results["risk"]
        project_legend.impact = legend_results["impact"]
        project_legend.combined_score = legend_results["combined_score"]
        project_legend.calculated_tier = legend_results["calculated_tier"]
        project_legend.final_tier = legend_results["final_tier"]
        project_legend.auto_tier = legend_results["auto_tier"]
        save_tiering(project_legend)

        project_legend.annual_revenue_in_millions = 10
        project_legend.annual_oi_annual_gross_margin_in_millions = 10

        legend_results = calculate_tiering(project_legend)
        project_legend.risk = legend_results["risk"]
        project_legend.impact = legend_results["impact"]
        project_legend.combined_score = legend_results["combined_score"]
        project_legend.calculated_tier = legend_results["calculated_tier"]
        project_legend.final_tier = legend_results["final_tier"]
        project_legend.auto_tier = legend_results["auto_tier"]
        save_tiering(project_legend)
