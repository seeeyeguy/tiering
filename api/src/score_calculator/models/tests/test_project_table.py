from django.test import TestCase

from score_calculator.models.ProjectTable import ProjectTable


class TestProjectTable(TestCase):
    """ Test functions in score_calculator.models.ProjectTable """

    fixtures = ["score_calculator/models/tests/fixtures/projects.json"]

    def test_str(self):
        """ Test valid cases for string function """

        program = ProjectTable.objects.get(proj_description="Alexandria")
        irad = ProjectTable.objects.get(proj_description="Eidolon")

        self.assertEqual(str(program), "Alexandria (PRGM) - $11257368.73")
        self.assertEqual(str(irad), "Eidolon (IRAD) - $99000000.00")

    def test_str_invalid(self):
        """ Test invalid/warn cases for string function """

        program = ProjectTable.objects.get(proj_description="Legend")
        irad = ProjectTable.objects.get(proj_description="Aurora")

        self.assertEqual(str(program), "Legend (PRGM) - ERR: NO COST GIVEN")
        self.assertEqual(str(irad), "Aurora (IRAD) - ERR: NO COST GIVEN")
