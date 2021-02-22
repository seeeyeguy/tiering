from django.test import TestCase

from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.tiering_calculation import calculate_tiering


class TestCalculate(TestCase):
    """ Test functions in score_calculator.utils.tiering_calculation """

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
        "score_calculator/models/fixtures/ProposalSummaryHelper.json",
    ]

    def test_calculate_program(self):
        """ Test calculate program where all numeric fields are strings"""

        project = ProjectTable.objects.get(id=1)

        project.project_type = "Pgm"
        project.contract_value = "10000"
        project.capital_proposal = "10000"
        project.direct_sales = "10000"
        project.fy19_cost_score = "10000"
        project.fy19_oi_score = "10000"
        project.fy19_rev_score = "10000"
        project.irad_current_fy_cost = "10000"
        project.irad_proposal = "10000"

        # If calculate_tiering does not convert str --> num,
        # the following line will throw an error.
        # No error being thrown is enough to verify bug
        # not present
        results = calculate_tiering(project, save=True)
        self.assertEqual(type(results), dict)

    def test_calculate_irad(self):
        """ Test calculate irad where all numeric fields are strings"""

        project = ProjectTable.objects.get(id=1)

        project.project_type = "irad"
        project.contract_value = "10000"
        project.capital_proposal = "10000"
        project.direct_sales = "10000"
        project.fy19_cost_score = "10000"
        project.fy19_oi_score = "10000"
        project.fy19_rev_score = "10000"
        project.irad_current_fy_cost = "10000"
        project.irad_proposal = "10000"

        # If calculate_tiering does not convert str --> num,
        # the following line will throw an error.
        # No error being thrown is enough to verify bug
        # not present
        results = calculate_tiering(project, save=True)
        self.assertEqual(type(results), dict)

    def test_calculate_proposal(self):
        """ Test calculate proposal where all numeric fields are strings"""

        project = ProjectTable.objects.get(id=1)

        project.project_type = "proposal"
        project.contract_value = "10000"
        project.capital_proposal = "10000"
        project.direct_sales = "10000"
        project.fy19_cost_score = "10000"
        project.fy19_oi_score = "10000"
        project.fy19_rev_score = "10000"
        project.irad_current_fy_cost = "10000"
        project.irad_proposal = "10000"

        # If calculate_tiering does not convert str --> num,
        # the following line will throw an error.
        # No error being thrown is enough to verify bug
        # not present
        results = calculate_tiering(project, save=True)
        self.assertEqual(type(results), dict)

    def test_calculate_big_decimal(self):
        """ Test calculate where all numeric fields are excessively long decimals"""

        project = ProjectTable.objects.get(id=1)

        project.contract_value = 123.123456789123456789123456789123456789
        project.capital_proposal = 123.123456789123456789123456789123456789
        project.direct_sales = 123.123456789123456789123456789123456789
        project.fy19_cost_score = 123.123456789123456789123456789123456789
        project.fy19_oi_score = 123.123456789123456789123456789123456789
        project.fy19_rev_score = 123.123456789123456789123456789123456789
        project.irad_current_fy_cost = 123.123456789123456789123456789123456789
        project.irad_proposal = 123.123456789123456789123456789123456789

        # If calculate_tiering does not round nums,
        # the following line will throw an error.
        # No error being thrown is enough to verify bug
        # not present
        results = calculate_tiering(project, save=True)
        self.assertEqual(type(results), dict)
