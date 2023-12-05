import json

from django.urls import reverse
from rest_framework import status
from reversion.models import Version

from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.views.tests.classes import RevisionTestCase


class TestQuery(RevisionTestCase):
    """ Test the Fetch endpoints """

    QUERY_CHANGED_IN_DATERANGE = reverse("get_changed_in_daterange")
    QUERY_GET_DIFFSET = reverse("diff_versions")
    QUERY_SEARCH = reverse("search_projects")

    #############################################
    # Tests that should pass below this block
    #############################################

    def test_get_all_changed(self):
        """ Test querying a fixture for changes over 1 Month """

        resp = self.client.post(
            self.QUERY_CHANGED_IN_DATERANGE,
            {
                "start_date": "2000-06-13 16:50:14.557393+00:00",
                "end_date": "2100-09-02 16:50:14.557393+00:00",
            },
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        # Revisions fixture contains at least 1 program edited
        # over this range of time
        self.assertGreaterEqual(len(data), 1)

    def test_get_all_range_with_nothing(self):
        """ Test querying a fixture for changes over a date range.
            This test specifically uses a range which should return
            no results. """

        resp = self.client.post(
            self.QUERY_CHANGED_IN_DATERANGE,
            {
                "start_date": "1982-05-20 00:00:00.000000+00:00",
                "end_date": "1982-09-20 00:00:01.000000+00:00",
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
                "start_date": "2000-06-13 16:50:14.557393+00:00",
                "end_date": "2100-09-02 16:50:14.557393+00:00",
                "new_only": True,
            },
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        # Revisions fixture contains at least 1 program that is new
        # over this range of time
        self.assertGreaterEqual(len(data), 1)

    def test_get_all_from_only_pim(self):
        """ Test querying a fixture for all programs edited by
            PIM Automated Ingest over a date range. """

        resp = self.client.post(
            self.QUERY_CHANGED_IN_DATERANGE,
            {
                "start_date": "2000-06-13 16:50:14.557393+00:00",
                "end_date": "2100-09-02 16:50:14.557393+00:00",
                "new_only": False,
                "source": "PIM",
            },
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        # Revisions fixture contains 3 program that have changed
        # , but only one was last edited by PIM Automated Ingest
        self.assertEqual(len(data), 1)

    def test_get_all_from_only_users(self):
        """ Test querying a fixture for all programs chnaged
            by users over a date range """

        resp = self.client.post(
            self.QUERY_CHANGED_IN_DATERANGE,
            {
                "start_date": "2000-06-13 16:50:14.557393+00:00",
                "end_date": "2100-09-02 16:50:14.557393+00:00",
                "new_only": True,
                "source": "USER",
            },
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = json.loads(resp.content)

        # Revisions fixture contains 4 programs
        # with changes in this date range.
        # In this case the one edited by PIM Aumated Ingest
        # is skipped.
        self.assertEqual(len(data), 3)

    def test_get_diffset(self):
        """ Test expected use case for diff_versions endpoint """

        project = ProjectTable.objects.get(proj_description="Legend")
        versions = Version.objects.get_for_object(project)

        resp = self.client.post(
            self.QUERY_GET_DIFFSET,
            {"version_1": versions[0].id, "version_2": versions[1].id},
            format="json",
        )

        data = json.loads(resp.content)

        # At this time there should be several values changed.
        # Content of `data` at time of authorship below:
        # {
        #   'diff_keys': [
        #       'annual_revenue_in_millions',
        #       'annual_oi_annual_gross_margin_in_millions',
        #       'customer',
        #       'technical',
        #       'impact',
        #       'risk',
        #       'combined_score',
        #       'last_edited_at'
        #   ]
        # }

        self.assertGreater(len(data["diff_keys"]), 0)

    def test_search_single_param(self):
        """
        Test expected use case for search_projects endpoint using
        a single query param.
        """

        # Test search by PA
        resp = self.client.post(
            self.QUERY_SEARCH,
            {"query": {"pa_number": "4N"}, "only_show_active": False},
            format="json",
        )

        data = json.loads(resp.content)

        self.assertEqual(resp.status_code, 200)
        self.assertGreaterEqual(len(data["projects"]), 1)

        # Test search by Program Name
        resp = self.client.post(
            self.QUERY_SEARCH,
            {"query": {"proj_description": "Antares"}, "only_show_active": False},
            format="json",
        )

        data = json.loads(resp.content)

        self.assertEqual(resp.status_code, 200)
        self.assertGreaterEqual(len(data["projects"]), 1)

    def test_search_multi_param(self):
        """
        Test expected use case for search_projects endpoint using
        multiple query params.
        """

        # Test search by PA & Project Name
        resp = self.client.post(
            self.QUERY_SEARCH,
            {
                "query": {
                    "pa_number": "4N",
                    "proj_description": "Ant",
                    "last_edited_by": "PIM",
                },
                "only_show_active": False,
            },
            format="json",
        )

        data = json.loads(resp.content)

        self.assertEqual(resp.status_code, 200)
        self.assertGreaterEqual(len(data["projects"]), 1)

    #############################################
    # Tests that should fail* below this block
    # *fail _gracefully_
    #############################################

    def test_get_diffset_invalid(self):
        """ Test user error case for diff_versions endpoint """
        project_1 = ProjectTable.objects.get(proj_description="Legend")
        versions_1 = Version.objects.get_for_object(project_1)

        project_2 = ProjectTable.objects.get(proj_description="Antares")
        versions_2 = Version.objects.get_for_object(project_2)

        # 1 and 4 represent different Projects, thus diffing them is a user error
        resp = self.client.post(
            self.QUERY_GET_DIFFSET,
            {"version_1": versions_1[0].id, "version_2": versions_2[0].id},
            format="json",
        )

        self.assertEqual(resp.status_code, 400)
