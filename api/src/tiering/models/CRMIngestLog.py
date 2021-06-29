from django.db import models


class CRMIngestLog(models.Model):
    """
        Log CRM Ingest job ran by the CRMIngest script.
        Used for tracking the history, as well as for
        determininig the next ingest date parameters
    """

    date_job_run = models.DateField(auto_now_add=True)
    ingest_start_date = models.DateField(auto_now=False, auto_now_add=False)
    ingest_end_date = models.DateField(auto_now=False, auto_now_add=False)
    ingested_row_count = models.IntegerField()
    ingest_failed = models.BooleanField(default=False)

    class Meta:
        managed = True
        verbose_name = "CRMIngestLog"
        verbose_name_plural = "CRMIngestLogs"

    def __str__(self):
        return "%s: %s --> %s (%d results) ingest_failed:%s" % (
            self.date_job_run,
            self.ingest_start_date,
            self.ingest_end_date,
            self.ingested_row_count,
            self.ingest_failed,
        )
