import os
from django.db import models


class ImsRevenueRange(models.Model):
    """Model for the IMS Range of Annual Revenue"""

    score = models.FloatField()
    input_value = models.IntegerField()
    low = models.FloatField(blank=True, null=True)
    high = models.FloatField(blank=True, null=True)
    revenue_range = models.CharField(max_length=50, db_column="range")

    class Meta:
        # If MODE is dev, manage table, else do not
        managed = bool(os.getenv("MODE") == "dev")
        app_label = "score_calculator"
        db_table = "tiering_ims_revenue_range"
