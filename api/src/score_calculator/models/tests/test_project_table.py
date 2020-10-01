from django.test import TestCase

from score_calculator.models.ProjectTable import ProjectTable


class TestProjectTable(TestCase):
    """ Test functions in score_calculator.models.ProjectTable """

    fixtures = ["score_calculator/models/tests/fixtures/projects.json"]

    def test_str(self):
        """ Test valid cases for string function """

        program = ProjectTable.objects.get(proj_description="Alexandria")
        irad = ProjectTable.objects.get(proj_description="Eidolon")
        program_str = str(program)
        program_str = " ".join(program_str.split())
        expected_program = "Alexandria (6C58, 61EU) \
[Unknown @ 2020-04-15 16:50:14.556000+00:00]"
        irad_str = str(irad)
        irad_str = " ".join(irad_str.split())
        expected_irad = "Eidolon (10LR) [Unknown @ 2020-01-01 00:00:00+00:00]"
        self.assertEqual(program_str, expected_program)
        self.assertEqual(irad_str, expected_irad)
