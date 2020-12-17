from django.test import TestCase

from score_calculator.models.ProjectTable import ProjectTable
from tiering.utils.tabletools import get_unique, get_formatted_name_string


class TestTableTools(TestCase):
    """ Test functions in tiering.utils.tabletools """

    fixtures = ["tiering/utils/tests/fixtures/projects.json"]

    def test_get_unique(self):
        """Tests function to retrieve unique column values for a model."""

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

    def test_get_formatted_name_string(self):
        """Tests whether name strings get formatted to "lastname, firstname" format.
        """

        contracts_mgr_test_cases = [
            (None, None),
            ("Reeder,Catherine B", "Reeder, Catherine B"),
            ("Wolfe,John E.", "Wolfe, John E."),
            ("Dingus,Kimberly", "Dingus, Kimberly"),
            ("Zeller,Courtney Lee", "Zeller, Courtney Lee"),
        ]

        finance_mgr_test_cases = [
            (None, None),
            ("LaFave.Lisa", "LaFave, Lisa"),
            ("Lee.Brandon.F", "Lee, Brandon F"),
            ("jgarver", "jgarver"),
            ("phamil02", "phamil02"),
            ("PFA_None", "PFA_None"),
            ("PFA_Lead", "PFA_Lead"),
        ]

        program_mgr_test_cases = [
            (None, None),
            ("Bates.3.Bill", "Bates, Bill"),
            ("Anderson.Jeff.S", "Anderson, Jeff S"),
            ("Chinoy.Howard", "Chinoy, Howard"),
            ("Newstead-Owen.Tammy", "Newstead-Owen, Tammy"),
            ("PM_Lead", "PM_Lead"),
        ]

        # Verify contracts manager results
        for tc in contracts_mgr_test_cases:
            tc_input, tc_expected_output = tc[0], tc[1]
            tc_actual_output = get_formatted_name_string(tc_input)
            self.assertEqual(tc_actual_output, tc_expected_output)

        # Verify finance manager results
        for tc in finance_mgr_test_cases:
            tc_input, tc_expected_output = tc[0], tc[1]
            tc_actual_output = get_formatted_name_string(tc_input)
            self.assertEqual(tc_actual_output, tc_expected_output)

        # Verify program manager results
        for tc in program_mgr_test_cases:
            tc_input, tc_expected_output = tc[0], tc[1]
            tc_actual_output = get_formatted_name_string(tc_input)
            self.assertEqual(tc_actual_output, tc_expected_output)
