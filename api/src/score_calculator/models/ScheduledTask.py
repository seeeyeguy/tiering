from django.db import models
from score_calculator.models import ProjectTable
import requests
from rq import get_current_job


class ScheduledTask(models.Model):
    # A model to save information about a scheduled task
    name = models.CharField(max_length=128)
    # A scheduled task has a common job id for all its occurences
    job_id = models.CharField(max_length=128)
    project = models.ForeignKey("ProjectTable", on_delete=models.CASCADE)
    result = models.CharField(max_length=128, blank=True, null=True)

    class Meta:
        # If MODE is dev, manage table, else do not
        managed = True
        db_table = "tiering_projects_job_queue"
        app_label = "score_calculator"
