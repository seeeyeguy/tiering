import json

from django.urls import reverse
from django.http import HttpResponse
from rest_framework import status
from rest_framework.test import APITestCase


class TestUpdate(APITestCase):
    """ Test the Validate Partial Project endpoint """

    VALIDATE_PARTIAL_PROJECT_URL = reverse("validate_partial_project")
    fixtures = ["score_calculator/views/tests/fixtures/projects.json"]

    #############################################
    # Tests that should pass below this block
    #############################################

    def test_new_name_and_new_pa(self):
        """ Test with new name and new PA """

        resp = self.client.post(
            self.VALIDATE_PARTIAL_PROJECT_URL,
            {"proj_description": "Foo", "pa_number": "bar"},
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_new_name_and_old_pa(self):
        """ Test with new name and old PA """

        resp = self.client.post(
            self.VALIDATE_PARTIAL_PROJECT_URL,
            {"proj_description": "Foo", "pa_number": "6C27"},
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_300_MULTIPLE_CHOICES)

    def test_old_name_and_new_pa(self):
        """ Test with old name and new PA """

        resp = self.client.post(
            self.VALIDATE_PARTIAL_PROJECT_URL,
            {"proj_description": "Legend", "pa_number": "bar"},
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_300_MULTIPLE_CHOICES)

    def test_old_name_and_old_pa_okay(self):
        """ Test with old name and old PA, but a new combination """

        resp = self.client.post(
            self.VALIDATE_PARTIAL_PROJECT_URL,
            {"proj_description": "Legend", "pa_number": "10LR"},
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_300_MULTIPLE_CHOICES)

    #############################################
    # Tests that should fail below this block
    #############################################

    def test_blank_name_and_pa(self):
        """ Test marking an inactive program as inactive (should fail) """

        resp = self.client.post(
            self.VALIDATE_PARTIAL_PROJECT_URL,
            {"proj_description": "", "pa_number": ""},
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)

    def test_old_name_and_old_pa_bad(self):
        """ Test with old name and old PA, in a previously existing combination """

        resp = self.client.post(
            self.VALIDATE_PARTIAL_PROJECT_URL,
            {"proj_description": "Legend", "pa_number": "6C27"},
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_409_CONFLICT)

class TestUpdateProposal(APITestCase):
    """ Test the Validate Partial Proposal Project endpoint """

    VALIDATE_PARTIAL_PROPOSAL_PROJECT_URL = reverse("validate_partial_proposal_project")
    fixtures = ["score_calculator/views/tests/fixtures/projects.json"]

    #############################################
    # Tests that should pass below this block
    #############################################

    def test_new_crm(self):
        """ Test with new crm """

        resp = self.client.post(
            self.VALIDATE_PARTIAL_PROPOSAL_PROJECT_URL,
            {"opportunity_id": "12345"},
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    #############################################
    # Tests that should fail below this block
    #############################################

    def test_blank_crm(self):
        """ Test marking an inactive program as inactive (should fail) """

        resp = self.client.post(
            self.VALIDATE_PARTIAL_PROPOSAL_PROJECT_URL,
            {"opportunity_id": ""},
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)

    def test_existing_crm(self):
        """ Test with existing crm """

        resp = self.client.post(
            self.VALIDATE_PARTIAL_PROPOSAL_PROJECT_URL,
            {"opportunity_id": "1234"},
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_409_CONFLICT)
