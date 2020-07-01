from django.db import models


class IngestLog(models.Model):
    date_job_run = models.DateField(auto_now_add=True)
    ingest_start_date = models.DateField(auto_now=False, auto_now_add=False)
    ingest_end_date = models.DateField(auto_now=False, auto_now_add=False)
    ingested_row_count = models.IntegerField()

    class Meta:
        verbose_name = "IngestLog"
        verbose_name_plural = "IngestLogs"

    def __str__(self):
        return "%s: %s --> %s (%d results)" % (
            self.date_job_run,
            self.ingest_start_date,
            self.ingest_end_date,
            self.ingested_row_count,
        )
