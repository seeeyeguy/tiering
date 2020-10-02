from django.urls import reverse
from rest_framework import status
from reversion.models import Version

from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.views.tests.classes import RevisionTestCase


class TestDelete(RevisionTestCase):
    """ Test the Delete endpoint """

    DELETE_PROJECT = reverse("delete_project")

    def test_delete_project(self):
        """ Test fetching a program from fixture """

        resp = self.client.post(self.DELETE_PROJECT, {"project": 1}, format="json")

        # Verify response code
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        remaining_projects = list(ProjectTable.objects.all())
        remaining_versions = list(Version.objects.all())

        remaining_project_ids = [project.id for project in remaining_projects]

        # Verify project deleted
        self.assertNotIn(1, remaining_project_ids)

        # Verify can get versions for all remaining
        for project in remaining_projects:
            Version.objects.get_for_object(project)

        # Verify can go from version --> project for all remaining
        for version in remaining_versions:
            project = version.object
            self.assertIsInstance(project, ProjectTable)

