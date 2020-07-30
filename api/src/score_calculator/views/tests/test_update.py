import json

from django.urls import reverse
from django.http import HttpResponse
from rest_framework import status
from rest_framework.test import APITestCase


class TestUpdate(APITestCase):
    """ Test the Transition endpoint """

    MARK_INACTIVE_URL = reverse("mark_project_inactive")
    fixtures = [
        "score_calculator/views/tests/fixtures/projects.json",
        "score_calculator/views/tests/fixtures/program_manager_mapping.json",
    ]

    #############################################
    # Tests that should pass below this block
    #############################################

    def test_mark_active_program_inactive(self):
        """ Test marking an active program as inactive """

        resp = self.client.post(self.MARK_INACTIVE_URL, {"project": "1", "user": "Developer"}, format="json")

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)
        self.assertEqual(data["is_active"], False)

    #############################################
    # Tests that should fail below this block
    #############################################

    def test_mark_inactive_program_inactive(self):
        """ Test marking an inactive program as inactive (should fail) """

        resp = self.client.post(self.MARK_INACTIVE_URL, {"project": "2", "user": "Developer"}, format="json")

        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
