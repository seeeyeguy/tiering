import json

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class TestUpdate(APITestCase):
    """ Test the Transition endpoint """

    CALCULATE_URL = reverse("calculate_tiering")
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

    def testing_updated_tiering_formulas_proposal(self):
        """ Test Calculate Endpoint using a test Proposal
            Result values are derived from what the endpoint returns today
            (2020/08/23) and operate under the assumption that the Tiering
            Calculation is currently correct. """

        args = {
            "project": 5,
            "last_edited_at": "2020-08-21T16:50:14.556Z",
            "last_edited_by": "Developer",
            "is_active": True,
            "is_active_locked": False,
            "opportunity_id": None,
            "contract_number": None,
            "pa_number": "6C27",
            "proj_description": "Sample Project",
            "segment": "SAS",
            "sector": "Electronic Warfare",
            "division": "Mission Solutions",
            "contracts_manager": "Not Specified",
            "contracts_manager_email": None,
            "finance_manager": "Not Specified",
            "finance_manager_email": None,
            "program_manager": "Not Specified",
            "program_manager_email": None,
            "contract_value": 100000.00,
            "start_date": "2020-9-9T17:32:39.908Z",
            "end_date": "2020-10-10T17:32:39.908Z",
            "mp": None,
            "project_type": "Proposal",
            "cost_score": None,
            "annual_revenue_in_millions": 325.0,
            "rev_score": None,
            "annual_oi_annual_gross_margin_in_millions": None,
            "oi_score": None,
            "contract_type": None,
            "customer": None,
            "schedule": None,
            "technical": None,
            "dependency": None,
            "sub_k_sc": None,
            "mr": None,
            "strategic": None,
            "proposal_contract_type": "9 - Fixed Price",
            "strategic_importance": "5 - Medium",
            "program_type": "3 - O&M, Services",
            "solution_type": "1 - Component",
            "teaming_content": "5 - 21-40%",
            "international_domestic_commercial": "5 - International Commercial",
            "sole_source": "9 - Yes",
            "l3harris_role": "5 - Subcontract, Sub Prime",
            "direct_sales": 50000,
            "irad_proposal": 1000000,
            "capital_proposal": 200000,
            "strategic_beachhead": "9 - Yes",
            "opportunity_type": "0 - No",
            "impact": 0,
            "risk": 4.975,
            "combined_score": 8.875,
            "proposed_tier": None,
            "proposed_tier_justification": None,
            "override_tier": None,
        }

        resp = self.client.post(self.CALCULATE_URL, args, format="json")

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        self.assertEqual(data["risk"], 8.875)
        self.assertEqual(data["impact"], 0)
        self.assertEqual(data["combined_score"], 8.875)
        self.assertEqual(data["tier"], 1)
        self.assertEqual(data["final_tier"], 1)

    def testing_updated_tiering_formulas_irad(self):
        """ Test Calculate Endpoint using a test IRAD
            Result values are derived from what the endpoint returns today
            (2021/08/23) and operate under the assumption that the Tiering
            Calculation is currently correct. """

        args = {
            "project": 4,
            "last_edited_at": "2020-04-15T16:50:14.556Z",
            "last_edited_by": "Unknown",
            "is_active": True,
            "is_active_locked": False,
            "opportunity_id": None,
            "contract_number": "CN005293",
            "pa_number": "6C27",
            "proj_description": "Legend",
            "segment": "SAS",
            "sector": "Electronic Warfare",
            "division": "Defensive Solutions",
            "contracts_manager": "Not Specified",
            "contracts_manager_email": None,
            "finance_manager": "Not Specified",
            "finance_manager_email": None,
            "program_manager": "Not Specified",
            "program_manager_email": None,
            "contract_value": None,
            "start_date": "2020-11-11T17:32:39.908Z",
            "end_date": "2020-12-12T17:32:39.908Z",
            "mp": "SOA",
            "project_type": "Irad",
            "irad_current_fy_cost": "15.7",
            "cost_score": 3.0,
            "rev_score": 0.0,
            "oi_score": 0.0,
            "contract_type": "6 - CPIF/CPAF",
            "customer": "9 - Very Difficult",
            "schedule": "9 - No Slack",
            "technical": "1 - Proven with Significant Harris Experience",
            "dependency": "4 - Some",
            "sub_k_sc": "1 - No Concerns",
            "mr": "6 - Little MR",
            "strategic": "4 - Some",
            "proposal_contract_type": None,
            "strategic_importance": None,
            "program_type": None,
            "solution_type": None,
            "teaming_content": None,
            "international_domestic_commercial": None,
            "sole_source": None,
            "l3harris_role": None,
            "impact": 3.0,
            "risk": 4.6775,
            "combined_score": 4,
            "proposed_tier": None,
            "proposed_tier_justification": "Write some justification here",
            "override_tier": None,
        }

        resp = self.client.post(self.CALCULATE_URL, args, format="json")

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        self.assertEqual(data["risk"], 4.6775)
        self.assertEqual(data["impact"], 3)
        self.assertEqual(data["combined_score"], 4)
        self.assertEqual(data["tier"], 3)
        self.assertEqual(data["final_tier"], 3)

    def testing_updated_tiering_formulas_program(self):
        """ Test Calculate Endpoint using a test Program
            Result values are derived from what the endpoint returns today
            (2021/08/20) and operate under the assumption that the Tiering
            Calculation is currently correct. """

        args = {
            "project": 4,
            "last_edited_at": "2020-04-15T16:50:14.556Z",
            "last_edited_by": "Unknown",
            "is_active": True,
            "is_active_locked": False,
            "opportunity_id": None,
            "contract_number": "CN005293",
            "pa_number": "6C27",
            "proj_description": "Legend 2",
            "segment": "CS",
            "sector": "Electronic Warfare",
            "division": "Defensive Solutions",
            "contracts_manager": "Not Specified",
            "contracts_manager_email": None,
            "finance_manager": "Not Specified",
            "finance_manager_email": None,
            "program_manager": "Not Specified",
            "program_manager_email": None,
            "contract_value": 200000.00,
            "start_date": "2020-10-10T17:32:39.908Z",
            "end_date": "2020-11-11T17:32:39.908Z",
            "mp": "SOA",
            "project_type": "Pgm",
            "cost_score": 0.0,
            "annual_revenue_in_millions": 59.456,
            "rev_score": 15.0,
            "annual_oi_annual_gross_margin_in_millions": 5.567,
            "oi_score": 7.0,
            "contract_type": "9 - Fixed Price (or IRAD)",
            "customer": "6 - Difficult",
            "schedule": "9 - No Slack",
            "technical": "1 - Proven with Significant Harris Experience",
            "dependency": "1 - Little to None",
            "sub_k_sc": "4 - Potential Supply Issues",
            "mr": "4 - Adequate MR",
            "strategic": "6 - Important",
            "proposal_contract_type": None,
            "strategic_importance": None,
            "program_type": None,
            "solution_type": None,
            "teaming_content": None,
            "international_domestic_commercial": None,
            "sole_source": None,
            "l3harris_role": None,
            "impact": 11.8,
            "risk": 5.6425,
            "combined_score": 8,
            "proposed_tier": None,
            "proposed_tier_justification": "Write some justification here",
            "override_tier": None,
        }

        resp = self.client.post(self.CALCULATE_URL, args, format="json")

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        self.assertEqual(data["risk"], 5.6425)
        self.assertEqual(data["impact"], 10)
        self.assertEqual(data["combined_score"], 8)
        self.assertEqual(data["tier"], 1)
        self.assertEqual(data["final_tier"], 1)

    def test_calculation_results(self):
        """ Test Calculate Endpoint using a test program
            Result values are derived from what the endpoint returns today
            (2020/05/15) and operate under the assumption that the Tiering
            Calculation is currently correct. """

        args = {
            "project": 4,
            "last_edited_at": "2020-04-15T16:50:14.556Z",
            "last_edited_by": "Unknown",
            "is_active": True,
            "is_active_locked": False,
            "opportunity_id": None,
            "contract_number": "CN005293",
            "pa_number": "6C27",
            "proj_description": "Legend 2",
            "segment": "CS",
            "sector": "Electronic Warfare",
            "division": "Defensive Solutions",
            "contracts_manager": "Not Specified",
            "contracts_manager_email": None,
            "finance_manager": "Not Specified",
            "finance_manager_email": None,
            "program_manager": "Not Specified",
            "program_manager_email": None,
            "contract_value": 200000.00,
            "start_date": "2020-10-10T17:32:39.908Z",
            "end_date": "2020-11-11T17:32:39.908Z",
            "mp": "SOA",
            "project_type": "Pgm",
            "cost_score": 0.0,
            "annual_revenue_in_millions": 43.185,
            "rev_score": 13.5,
            "annual_oi_annual_gross_margin_in_millions": 4.409,
            "oi_score": 5.0,
            "contract_type": "9 - Fixed Price (or IRAD)",
            "customer": "4 - Fairly Reasonable",
            "schedule": "9 - No Slack",
            "technical": "6 - New Technology",
            "dependency": "4 - Some",
            "sub_k_sc": "4 - Potential Supply Issues",
            "mr": "6 - Little MR",
            "strategic": "6 - Important",
            "proposal_contract_type": None,
            "strategic_importance": None,
            "program_type": None,
            "solution_type": None,
            "teaming_content": None,
            "international_domestic_commercial": None,
            "sole_source": None,
            "l3harris_role": None,
            "impact": 10.0,
            "risk": 8.35,
            "combined_score": 9,
            "proposed_tier": None,
            "proposed_tier_justification": "Write some justification here",
            "override_tier": None,
        }

        resp = self.client.post(self.CALCULATE_URL, args, format="json")

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        self.assertEqual(data["risk"], 8.35)
        self.assertEqual(data["impact"], 10)
        self.assertEqual(data["combined_score"], 9)
        self.assertEqual(data["tier"], 1)
        self.assertEqual(data["final_tier"], 1)

    def test_calculation_results_irad(self):
        """ Test Calculate Endpoint using a test IR&D
            Result values are derived from what the endpoint returns today
            (2020/05/15) and operate under the assumption that the Tiering
            Calculation is currently correct. """

        args = {
            "project": 4,
            "last_edited_at": "2020-04-15T16:50:14.556Z",
            "last_edited_by": "Unknown",
            "is_active": True,
            "is_active_locked": False,
            "opportunity_id": None,
            "contract_number": "CN005293",
            "pa_number": "6C27",
            "proj_description": "Legend",
            "segment": "IMS",
            "sector": "Electronic Warfare",
            "division": "Defensive Solutions",
            "contracts_manager": "Not Specified",
            "contracts_manager_email": None,
            "finance_manager": "Not Specified",
            "finance_manager_email": None,
            "program_manager": "Not Specified",
            "program_manager_email": None,
            "contract_value": None,
            "start_date": "2020-11-11T17:32:39.908Z",
            "end_date": "2020-12-12T17:32:39.908Z",
            "mp": "SOA",
            "project_type": "Irad",
            "irad_current_fy_cost": "10.2",
            "cost_score": 0.0,
            "rev_score": 13.5,
            "oi_score": 5.0,
            "contract_type": "9 - Fixed Price (or IRAD)",
            "customer": "4 - Fairly Reasonable",
            "schedule": "9 - No Slack",
            "technical": "6 - New Technology",
            "dependency": "4 - Some",
            "sub_k_sc": "4 - Potential Supply Issues",
            "mr": "6 - Little MR",
            "strategic": "6 - Important",
            "proposal_contract_type": None,
            "strategic_importance": None,
            "program_type": None,
            "solution_type": None,
            "teaming_content": None,
            "international_domestic_commercial": None,
            "sole_source": None,
            "l3harris_role": None,
            "impact": 10.0,
            "risk": 8.35,
            "combined_score": 9,
            "proposed_tier": None,
            "proposed_tier_justification": "Write some justification here",
            "override_tier": None,
        }

        resp = self.client.post(self.CALCULATE_URL, args, format="json")

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        self.assertEqual(data["risk"], 8.35)
        self.assertEqual(data["impact"], 9)
        self.assertEqual(data["combined_score"], 9)
        self.assertEqual(data["tier"], 1)
        self.assertEqual(data["final_tier"], 1)

    def test_calculation_results_proposal(self):
        """ Test Calculate Endpoint using a test Proposal
            Result values are derived from what the endpoint returns today
            (2020/08/21) and operate under the assumption that the Tiering
            Calculation is currently correct. """

        args = {
            "project": 5,
            "last_edited_at": "2020-08-21T16:50:14.556Z",
            "last_edited_by": "Developer",
            "is_active": True,
            "is_active_locked": False,
            "opportunity_id": None,
            "contract_number": None,
            "pa_number": "6C27",
            "proj_description": "Sample Project",
            "segment": "SAS",
            "sector": "Electronic Warfare",
            "division": "Mission Solutions",
            "contracts_manager": "Not Specified",
            "contracts_manager_email": None,
            "finance_manager": "Not Specified",
            "finance_manager_email": None,
            "program_manager": "Not Specified",
            "program_manager_email": None,
            "contract_value": 100000.00,
            "start_date": "2020-9-9T17:32:39.908Z",
            "end_date": "2020-10-10T17:32:39.908Z",
            "mp": None,
            "project_type": "Proposal",
            "cost_score": None,
            "annual_revenue_in_millions": 180.0,
            "rev_score": None,
            "annual_oi_annual_gross_margin_in_millions": None,
            "oi_score": None,
            "contract_type": None,
            "customer": None,
            "schedule": None,
            "technical": None,
            "dependency": None,
            "sub_k_sc": None,
            "mr": None,
            "strategic": None,
            "proposal_contract_type": "9 - Fixed Price",
            "strategic_importance": "5 - Medium",
            "program_type": "9 - Development",
            "solution_type": "9 - End-to-end",
            "teaming_content": "5 - 21-40%",
            "international_domestic_commercial": "5 - International Commercial",
            "sole_source": "0 - No",
            "l3harris_role": "9 - Prime, Partnership, JV",
            "direct_sales": 50000,
            "irad_proposal": 1000000,
            "capital_proposal": 200000,
            "strategic_beachhead": "9 - Yes",
            "opportunity_type": "0 - No",
            "impact": 0,
            "risk": 7.8,
            "combined_score": 7.8,
            "proposed_tier": None,
            "proposed_tier_justification": None,
            "override_tier": None,
        }

        resp = self.client.post(self.CALCULATE_URL, args, format="json")

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        self.assertEqual(data["risk"], 12.45)
        self.assertEqual(data["impact"], 0)
        self.assertEqual(data["combined_score"], 12.45)
        self.assertEqual(data["tier"], 1)
        self.assertEqual(data["final_tier"], 1)

    def test_save_new(self):
        """ Test saving a valid, new program """

        original_id = 1
        args = {
            "project": original_id,
            "last_edited_at": "2020-04-15T16:50:14.556Z",
            "last_edited_by": "Unknown",
            "is_active": True,
            "is_active_locked": False,
            "opportunity_id": None,
            "contract_number": "CN005293",
            "pa_number": "6C27",
            "proj_description": "Antares",
            "segment": "AS",
            "sector": "Electronic Warfare",
            "division": "Defensive Solutions",
            "contracts_manager": "Not Specified",
            "contracts_manager_email": None,
            "finance_manager": "Not Specified",
            "finance_manager_email": None,
            "program_manager": "Not Specified",
            "program_manager_email": None,
            "contract_value": None,
            "start_date": None,
            "end_date": None,
            "mp": "SOA",
            "project_type": "Pgm",
            "irad_current_fy_cost": None,
            "cost_score": 0.0,
            "annual_revenue_in_millions": 43.185,
            "rev_score": 13.5,
            "annual_oi_annual_gross_margin_in_millions": 4.409,
            "oi_score": 5.0,
            "contract_type": "9 - Fixed Price (or IRAD)",
            "customer": "4 - Fairly Reasonable",
            "schedule": "9 - No Slack",
            "technical": "6 - New Technology",
            "dependency": "4 - Some",
            "sub_k_sc": "4 - Potential Supply Issues",
            "mr": "6 - Little MR",
            "strategic": "6 - Important",
            "proposal_contract_type": None,
            "strategic_importance": None,
            "program_type": None,
            "solution_type": None,
            "teaming_content": None,
            "international_domestic_commercial": None,
            "sole_source": None,
            "l3harris_role": None,
            "impact": 10.0,
            "risk": 8.3511,
            "combined_score": 9,
            "proposed_tier": 2,
            "proposed_tier_justification": "Write some justification here",
            "override_tier": None,
            "save": True,
            "forceCreateNew": True,
        }

        resp = self.client.post(self.CALCULATE_URL, args, format="json")

        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertNotEqual(json.loads(resp.content)["id"], original_id)

    def test_save_existing(self):
        """ Test saving a valid, existing program """

        args = {
            "project": 1,
            "last_edited_at": "2020-04-15T16:50:14.556Z",
            "last_edited_by": "Unknown",
            "is_active": True,
            "is_active_locked": False,
            "opportunity_id": None,
            "contract_number": "CN005293",
            "pa_number": "6C27",
            "proj_description": "Legend",
            "segment": "SAS",
            "sector": "Electronic Warfare",
            "division": "Defensive Solutions",
            "contracts_manager": "Not Specified",
            "contracts_manager_email": None,
            "finance_manager": "Not Specified",
            "finance_manager_email": None,
            "program_manager": "Not Specified",
            "program_manager_email": None,
            "contract_value": 200000.00,
            "start_date": None,
            "end_date": None,
            "mp": "SOA",
            "project_type": "Pgm",
            "irad_current_fy_cost": None,
            "cost_score": 0.0,
            "annual_revenue_in_millions": 43.185,
            "rev_score": 13.5,
            "annual_oi_annual_gross_margin_in_millions": 4.409,
            "oi_score": 5.0,
            "contract_type": "9 - Fixed Price (or IRAD)",
            "customer": "4 - Fairly Reasonable",
            "schedule": "9 - No Slack",
            "technical": "6 - New Technology",
            "dependency": "4 - Some",
            "sub_k_sc": "4 - Potential Supply Issues",
            "mr": "6 - Little MR",
            "strategic": "6 - Important",
            "proposal_contract_type": None,
            "strategic_importance": None,
            "program_type": None,
            "solution_type": None,
            "teaming_content": None,
            "international_domestic_commercial": None,
            "sole_source": None,
            "l3harris_role": None,
            "impact": 10.0,
            "risk": 8.3511,
            "combined_score": 9,
            "proposed_tier": 2,
            "proposed_tier_justification": "Write some justification here",
            "override_tier": None,
            "save": True,
        }

        resp = self.client.post(self.CALCULATE_URL, args, format="json")

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_propose_tier(self):
        """ Test Proposing a Tier
            Since we aren't providing an Override Tier, Proposed should
            be accepted regardless of other inputs. """

        args = {
            "project": 1,
            "last_edited_at": "2020-04-15T16:50:14.556Z",
            "last_edited_by": "Unknown",
            "is_active": True,
            "is_active_locked": False,
            "opportunity_id": None,
            "contract_number": "CN005293",
            "pa_number": "6C27",
            "proj_description": "Legend",
            "segment": "SAS",
            "sector": "Electronic Warfare",
            "division": "Defensive Solutions",
            "contracts_manager": "Not Specified",
            "contracts_manager_email": None,
            "finance_manager": "Not Specified",
            "finance_manager_email": None,
            "program_manager": "Not Specified",
            "program_manager_email": None,
            "contract_value": None,
            "start_date": "2020-11-11T17:32:39.908Z",
            "end_date": "2020-12-12T17:32:39.908Z",
            "mp": "SOA",
            "project_type": "Pgm",
            "irad_current_fy_cost": None,
            "cost_score": 0.0,
            "annual_revenue_in_millions": 43.185,
            "rev_score": 13.5,
            "annual_oi_annual_gross_margin_in_millions": 4.409,
            "oi_score": 5.0,
            "contract_type": "9 - Fixed Price (or IRAD)",
            "customer": "4 - Fairly Reasonable",
            "schedule": "9 - No Slack",
            "technical": "6 - New Technology",
            "dependency": "4 - Some",
            "sub_k_sc": "4 - Potential Supply Issues",
            "mr": "6 - Little MR",
            "strategic": "6 - Important",
            "proposal_contract_type": None,
            "strategic_importance": None,
            "program_type": None,
            "solution_type": None,
            "teaming_content": None,
            "international_domestic_commercial": None,
            "sole_source": None,
            "l3harris_role": None,
            "impact": 10.0,
            "risk": 8.3511,
            "combined_score": 9,
            "proposed_tier": 3,
            "proposed_tier_justification": "Write some justification here",
            "override_tier": None,
        }

        resp = self.client.post(self.CALCULATE_URL, args, format="json")

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        self.assertEqual(data["final_tier"], 3)

    def test_override_tier(self):
        """ Test Overriding a Tier """

        args = {
            "project": 1,
            "last_edited_at": "2020-04-15T16:50:14.556Z",
            "last_edited_by": "Unknown",
            "is_active": True,
            "is_active_locked": False,
            "opportunity_id": None,
            "contract_number": "CN005293",
            "pa_number": "6C27",
            "proj_description": "Legend",
            "segment": "SAS",
            "sector": "Electronic Warfare",
            "division": "Defensive Solutions",
            "contracts_manager": "Not Specified",
            "contracts_manager_email": None,
            "finance_manager": "Not Specified",
            "finance_manager_email": None,
            "program_manager": "Not Specified",
            "program_manager_email": None,
            "contract_value": 100000.00,
            "start_date": "2020-10-10T17:32:39.908Z",
            "end_date": "2020-11-11T17:32:39.908Z",
            "mp": "SOA",
            "project_type": "Pgm",
            "irad_current_fy_cost": None,
            "cost_score": 0.0,
            "annual_revenue_in_millions": 43.185,
            "rev_score": 13.5,
            "annual_oi_annual_gross_margin_in_millions": 4.409,
            "oi_score": 5.0,
            "contract_type": "9 - Fixed Price (or IRAD)",
            "customer": "4 - Fairly Reasonable",
            "schedule": "9 - No Slack",
            "technical": "6 - New Technology",
            "dependency": "4 - Some",
            "sub_k_sc": "4 - Potential Supply Issues",
            "mr": "6 - Little MR",
            "strategic": "6 - Important",
            "proposal_contract_type": None,
            "strategic_importance": None,
            "program_type": None,
            "solution_type": None,
            "teaming_content": None,
            "international_domestic_commercial": None,
            "sole_source": None,
            "l3harris_role": None,
            "impact": 10.0,
            "risk": 8.3511,
            "combined_score": 9,
            "proposed_tier": 3,
            "proposed_tier_justification": "Write some justification here",
            "override_tier": 4,
        }

        resp = self.client.post(self.CALCULATE_URL, args, format="json")

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        self.assertEqual(data["final_tier"], 4)
