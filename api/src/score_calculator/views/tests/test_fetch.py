import json

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from score_calculator.models.ProjectTable import ProjectTable


class TestFetch(APITestCase):
    """ Test the Fetch endpoints """

    fixtures = [
        "score_calculator/views/tests/fixtures/projects.json",
        "score_calculator/views/tests/fixtures/reversion.json",
    ]

    FETCH_PROJECT_DATA = reverse("fetch_project_data")
    FETCH_REVISION_LIST = reverse("fetch_revision_list")

    #############################################
    # Tests that should pass below this block
    #############################################

    def test_fetch_program(self):
        """ Test fetching a program from fixture """

        resp = self.client.post(
            self.FETCH_PROJECT_DATA, {"project_name": "Legend"}, format="json"
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)
        self.assertEqual(data["proj_description"], "Legend")

    def test_fetch_program_instance(self):
        """ Test fetching a program from fixture """

        resp = self.client.post(
            self.FETCH_PROJECT_DATA,
            {"project_name": "Legend", "version_id": 1},
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        # data should be dict repr of a Tiering Row
        # --> we shouldn't get any errors if we try to convert
        #     it back to a Tiering Project model
        if "version_id" in data:
            del data["version_id"]

        project = ProjectTable(**data)

    def test_fetch_revision_list(self):
        """ Test fetching revision list for a program """

        resp = self.client.post(
            self.FETCH_REVISION_LIST, {"project_name": "Legend"}, format="json"
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        self.assertGreater(len(data), 1)

        # data should be of form
        # [
        #    {"id": x, "comment": y},
        #    {"id": x, "comment": y},
        #    ...
        # ]
        for rev in data:
            self.assertIn("id", rev)
            self.assertIn("comment", rev)
