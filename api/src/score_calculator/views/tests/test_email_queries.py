import json

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from score_calculator.views.tests.classes import RevisionTestCase


class TestEmailQueries(APITestCase):
    """ Test Email Query Endpoint """

    QUERY_SEARCH_EMAIL_LOG = reverse("search_email_log")

    fixtures = [
        "score_calculator/models/fixtures/ProjectTable.json",
        "tiering/models/fixtures/EmailLog.json",
    ]

    def test_search_email_log(self):
        """ Test searching the email log """

        resp1 = self.client.post(
            self.QUERY_SEARCH_EMAIL_LOG, 
            {"startDate": "2000-01-01 00:00:00 EST", "endDate": "3000-01-01 00:00:00 EST"},
            format="json",
        )

        data = json.loads(resp1.content)
        total_num_results = data["nResults"]

        resp2 = self.client.post(
            self.QUERY_SEARCH_EMAIL_LOG,
            {
                "startDate": "2000-01-01 00:00:00 EST",
                "endDate": "3000-01-01 00:00:00 EST",
                "result": "Only Successes",
            },
            format="json",
        )

        data = json.loads(resp2.content)
        num_success = data["nResults"]

        resp3 = self.client.post(
            self.QUERY_SEARCH_EMAIL_LOG,
            {
                "startDate": "2000-01-01 00:00:00 EST",
                "endDate": "3000-01-01 00:00:00 EST",
                "result": "Only Failures",
            },
            format="json",
        )

        data = json.loads(resp3.content)
        num_failures = data["nResults"]

        self.assertEqual(total_num_results, num_success + num_failures)
        self.assertEqual(resp1.status_code, 200)
        self.assertEqual(resp2.status_code, 200)
        self.assertEqual(resp3.status_code, 200)
