import os
from django.db import models


class PursuitPrioritiesHelper(models.Model):
    """ This table stores minimum set priorities of tracked opportunities'
    strategic importance."""

    sector = models.CharField(max_length=128)
    opportunity_name = models.TextField()
    priority_level = models.CharField(max_length=20)
    num_projects_updated = models.IntegerField()

    def __str__(self):
        return_result = (
            f"({self.sector}/{self.opportunity_name}): {self.priority_level}"
        )
        return return_result

    class Meta:
        # If MODE is dev, manage table, else do not
        managed = bool(os.getenv("MODE") == "dev")
        app_label = "score_calculator"
        db_table = "tiering_pursuit_priorities_helper"
