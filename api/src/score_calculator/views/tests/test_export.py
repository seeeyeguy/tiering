import json

from django.urls import reverse
from rest_framework import status

from score_calculator.views.tests.classes import RevisionTestCase


class TestExport(RevisionTestCase):
    """ Test the Fetch endpoints """

    EXPORT_DIFF_DATA = reverse("get_query_export")

    def test_fetch_program(self):
        """ Test fetching a program from fixture """

        resp = self.client.post(
            self.EXPORT_DIFF_DATA,
            {
                "start_date": "2020-07-01 00:00:00.000000+00:00",
                "end_date": "2920-09-01 00:00:00.000000+00:00",
                "new_only": "true",
                "source": "USER",
            },
            format="json",
        )

        # Simply verify the request succeeds without crashing
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

