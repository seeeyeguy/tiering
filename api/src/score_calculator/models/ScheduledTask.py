from django.db import models
import requests
from rq import get_current_job


class ScheduledTask(models.Model):
    # A model to save information about a scheduled task
    name = models.CharField(max_length=128)
    # A scheduled task has a common job id for all its occurences
    job_id = models.CharField(max_length=128)
    project = models.ForeignKey("ProjectTable")
    result = models.CharField(max_length=128, blank=True, null=True)
