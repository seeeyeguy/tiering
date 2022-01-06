from django.test import TestCase

from score_calculator.utils.notification import last_names_match


class TestLastNamesMatch(TestCase):
    """ Test last names match function in score_calculator.utils.notification """

    def test_general_case(self):
        """ Test last names match function with a general case. """
        self.assertEqual(
            True, last_names_match("Smith, James", "James.Smith@L3Harris.com")
        )

    def test_failure_case(self):
        """ Test last names match function with a failure case. """
        self.assertEqual(
            False, last_names_match("Jones, James", "James.Smith@L3Harris.com")
        )

    def test_middle_name_case(self):
        """ Test last names match function with a middle name case. """
        self.assertEqual(
            True, last_names_match("Martin, Nicole", "nicole.z.martin@l3harris.com")
        )

    def test_apostrophe_in_name_case(self):
        """ Test last names match function with a apostrophe in name case. """
        self.assertEqual(
            True, last_names_match("O'Brien, Stephan", "stephan.j.obrien@l3harris.com")
        )

    def test_space_in_name_case(self):
        """ Test last names match function with a space in name case. """
        self.assertEqual(
            True, last_names_match("du Castel, Julien", "Julien.duCastel@l3harris.com")
        )

    def test_numbers_in_email_case(self):
        """ Test last names match function with numbers in email case. """
        self.assertEqual(
            True, last_names_match("Smith, Steven", "Steven.Smith2@l3harris.com")
        )

    def test_trl_in_email_case(self):
        """ Test last names match function with the "trl" string in email case. """
        self.assertEqual(
            True, last_names_match("Puttnam, Dave", "david.puttnam.trl@l3harris.com")
        )

    def test_harris_domain_case(self):
        """ Test last names doesn't match function with harris.com domain name case. """
        self.assertEqual(
            False, last_names_match("Raymond, Brian", "braymo03@harris.com")
        )
