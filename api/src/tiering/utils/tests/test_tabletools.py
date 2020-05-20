from django.test import TestCase

from tiering.utils.tabletools import get_unique
from score_calculator.models.ProjectTable import ProjectTable


class TestTableTools(TestCase):
    """ Test functions in tiering.utils.tabletools """

    fixtures = ["tiering/utils/tests/fixtures/projects.json"]

    def test_get_unique(self):
        unique_segments = get_unique(ProjectTable, "segment")
        unique_sectors = get_unique(ProjectTable, "sector")

        # Verify results

        # unique_segments should be ["SAS"]
        self.assertEqual(len(unique_segments), 1)
        self.assertIn("SAS", unique_segments)

        # unique_sectors should be ["Electronic Warfare", "Space Systems"]
        self.assertEqual(len(unique_sectors), 2)
        self.assertIn("Electronic Warfare", unique_sectors)
        self.assertIn("Space Systems", unique_sectors)
