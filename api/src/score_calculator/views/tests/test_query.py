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

    QUERY_CHANGED_IN_DATERANGE = reverse("get_changed_in_daterange")

    #############################################
    # Tests that should pass below this block
    #############################################

    def test_get_all_changed(self):
        """ Test querying a fixture for changes over 1 Month """

        resp = self.client.post(
            self.QUERY_CHANGED_IN_DATERANGE,
            {
                "start_date": "2020-04-01 16:50:14.557393+00:00",
                "end_date": "2020-05-01 16:50:14.557393+00:00",
            },
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        # Revisions fixture contains 2 programs edited
        # over this range of time
        self.assertEqual(len(data), 2)

    def test_get_all_changed_old_edit(self):
        """ Test querying a fixture for changes over 1 Month.
            This test specifically looks for an old edit when
            the program has been edited after the end_date 
            (this invalidates methods based around last_updated_at)"""

        resp = self.client.post(
            self.QUERY_CHANGED_IN_DATERANGE,
            {
                "start_date": "2020-03-02 16:50:14.557393+00:00",
                "end_date": "2020-04-02 16:50:14.557393+00:00",
            },
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        # Revisions fixture contains 1 program edited
        # over this range of time
        self.assertEqual(len(data), 1)

    def test_get_all_range_with_nothing(self):
        """ Test querying a fixture for changes over a date range.
            This test specifically uses a range which should return
            no results. """

        resp = self.client.post(
            self.QUERY_CHANGED_IN_DATERANGE,
            {
                "start_date": "1982-05-20 00:00:00.000000+00:00",
                "end_date": "1982-05-20 00:00:01.000000+00:00",
            },
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        self.assertEqual(len(data), 0)


    def test_get_all_new(self):
        """ Test querying a fixture for only new programs over a date range """

        resp = self.client.post(
            self.QUERY_CHANGED_IN_DATERANGE,
            {
                "start_date": "2020-04-13 16:50:14.557393+00:00",
                "end_date": "2020-05-01 16:50:14.557393+00:00",
                "new_only": True,
            },
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        # Revisions fixture contains 1 program that is new
        # over this range of time
        self.assertEqual(len(data), 1)
