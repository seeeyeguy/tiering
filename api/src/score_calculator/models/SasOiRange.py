import os
from django.db import models


class SasOiRange(models.Model):
    """Model for the SAS Range of Annual OI / Gross Margin"""

    score = models.FloatField()
    input_value = models.IntegerField()
    low = models.FloatField(blank=True, null=True)
    high = models.FloatField(blank=True, null=True)
    oi_range = models.CharField(max_length=50, db_column="range")

    class Meta:
        # If MODE is dev, manage table, else do not
        managed = bool(os.getenv("MODE") == "dev")
        app_label = "score_calculator"
        db_table = "tiering_sas_oi_range"
