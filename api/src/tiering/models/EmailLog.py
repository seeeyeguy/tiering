from django.db import models

CASE_INGEST = "Ingest from PIM"
CASE_EDIT = "User-Edited"


class EmailLog(models.Model):
    """ Keeps history and metadata about emails that were sent. """

    date_sent = models.DateTimeField(auto_now_add=True)
    recipients = models.TextField()
    email_succeeded = models.BooleanField()
    case = models.TextField()
    project = models.ForeignKey(
        "score_calculator.ProjectTable", on_delete=models.SET_NULL, null=True
    )
    pa_number = models.TextField(null=True, blank=True)
    opportunity_id = models.TextField(null=True, blank=True)
    mismatch = models.BooleanField(default=False)

    class Meta:
        verbose_name = "EmailLog"
        verbose_name_plural = "EmailLogs"

    def __str__(self):
        return "Email sent to %s @ %s (%s) about %s" % (
            self.recipients,
            self.date_sent,
            self.case,
            self.project,
        )
