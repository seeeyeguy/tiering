import json

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.views.fetch import sort_tiering_options


class TestFetch(APITestCase):
    """ Test the Fetch endpoints """

    fixtures = [
        "score_calculator/views/tests/fixtures/projects.json",
        "score_calculator/views/tests/fixtures/reversion.json",
    ]

    FETCH_PROJECT_DATA = reverse("fetch_project_data")
    FETCH_REVISION_LIST = reverse("fetch_revision_list")
    FETCH_DROPDOWNS = reverse("dropdown_options")
    FETCH_PROPOSAL_DROPDOWNS = reverse("proposal_dropdown_options")

    #############################################
    # Tests that should pass below this block
    #############################################

    def test_fetch_program(self):
        """ Test fetching a program from fixture """

        resp = self.client.post(
            self.FETCH_PROJECT_DATA,
            {"proj_description": "Legend", "pa_number": "6C27",
             "opportunity_id": ""},
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)
        self.assertEqual(data["proj_description"], "Legend")

    def test_fetch_program_instance(self):
        """ Test fetching a program from fixture """

        resp = self.client.post(
            self.FETCH_PROJECT_DATA, {"project_id": 1}, format="json"
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        # data should be dict repr of a Tiering Row
        # --> we shouldn't get any errors if we try to convert
        #     it back to a Tiering Project model
        if "project_id" in data:
            del data["project_id"]

        ProjectTable(**data)
        self.assertEqual(data["proj_description"], "Legend")

    def test_fetch_revision_list(self):
        """ Test fetching revision list for a program """

        resp = self.client.post(
            self.FETCH_REVISION_LIST, {"project_id": 1}, format="json"
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        # data should be of form
        # [
        #    {"id": x, "comment": y},
        #    {"id": x, "comment": y},
        #    ...
        # ]
        for rev in data:
            self.assertIn("id", rev)
            self.assertIn("comment", rev)

    def test_fetch_dropdowns(self):
        """ Test fetching dropdown lists """

        resp = self.client.post(self.FETCH_DROPDOWNS, format="json")

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        self.assertIsInstance(data["projects"], list)
        self.assertIsInstance(data["contract_types"], list)
        self.assertIsInstance(data["customers"], list)
        self.assertIsInstance(data["schedules"], list)
        self.assertIsInstance(data["technicals"], list)
        self.assertIsInstance(data["dependencies"], list)
        self.assertIsInstance(data["subkscs"], list)
        self.assertIsInstance(data["mrs"], list)
        self.assertIsInstance(data["strategics"], list)

    def test_fetch_proposal_dropdowns(self):
        """ Test fetching proposal dropdown lists """

        resp = self.client.post(self.FETCH_PROPOSAL_DROPDOWNS, format="json")

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        self.assertIsInstance(data["projects"], list)
        self.assertIsInstance(data["proposal_contract_types"], list)
        self.assertIsInstance(data["strategic_importances"], list)
        self.assertIsInstance(data["program_types"], list)
        self.assertIsInstance(data["solution_types"], list)
        self.assertIsInstance(data["teaming_contents"], list)
        self.assertIsInstance(data["international_domestic_commercials"], list)
        self.assertIsInstance(data["total_discretionary_investments"], list)
        self.assertIsInstance(data["sole_sources"], list)
        self.assertIsInstance(data["l3harris_roles"], list)

    def test_sort_tiering_options(self):
        """ Test sorting function for Tiering options """

        elements = [
            "2 - Very reasonable",
            "99 - No alternative",
            "13 - Go directly to jail, do not pass go, do not collect $200",
            "7 - You must construct additional pylons",
            "3 - Oh hi Mark",
            "52 - Write some text here",
        ]

        sorted_elements = sort_tiering_options(elements)

        self.assertListEqual(
            sorted_elements,
            [
                "2 - Very reasonable",
                "3 - Oh hi Mark",
                "7 - You must construct additional pylons",
                "13 - Go directly to jail, do not pass go, do not collect $200",
                "52 - Write some text here",
                "99 - No alternative",
            ],
        )
