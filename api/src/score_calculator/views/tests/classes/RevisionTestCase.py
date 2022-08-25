from rest_framework.test import APITestCase

from score_calculator.models.ProjectTable import ProjectTable
import score_calculator.utils.tiering_calculation as tiering_calculator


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

    # pylint: disable=R0201 # Method could be a function (no-self-use)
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

        tiering_calculator.calculate_tiering(project_alexandria, save=True)

        tiering_calculator.calculate_tiering(project_eidolon, save=True)

        tiering_calculator.calculate_tiering(project_legend, save=True)

        project_legend.annual_revenue_in_millions = 10
        project_legend.annual_oi_annual_gross_margin_in_millions = 10

        tiering_calculator.calculate_tiering(project_legend, save=True)
