from django.test import TestCase

from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.notification import send_email


class TestSendEmail(TestCase):
    """ Test functions in score_calculator.utils.notification """

    fixtures = ["score_calculator/views/tests/fixtures/projects.json"]

    def test_send_email(self):
        """ Test sending an email. """

        project = ProjectTable.objects.get(id=1)
        send_email(
            project,
            use_case="update",
            TO=["Steven.Rohr@L3Harris.com"],
            force_send_email=True,
        )
        # Satisfy pylint
        print(self.fixtures)

    def test_send_email_multiple_recipients(self):
        """ Test sending an email to multiple people. """

        project = ProjectTable.objects.get(id=2)
        send_email(
            project,
            use_case="update",
            TO=["Steven.Rohr@L3Harris.com", "Chhewang.Sherpa@L3Harris.com"],
            force_send_email=True,
        )
        # Satisfy pylint
        print(self.fixtures)
