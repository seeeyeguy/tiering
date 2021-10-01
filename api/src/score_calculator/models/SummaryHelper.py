import os
from django.db import models


class SummaryHelper(models.Model):
    """Model for the Summary Helper to map input values to scores"""

    score = models.FloatField()
    input_value = models.IntegerField()
    contract_type_hidden = models.CharField(max_length=50)
    contract_type = models.CharField(max_length=50)
    customer_hidden = models.TextField()
    customer = models.TextField()
    schedule_hidden = models.CharField(max_length=50)
    schedule = models.CharField(max_length=50)
    technical_hidden = models.TextField()
    technical = models.TextField()
    dependency_hidden = models.CharField(max_length=50)
    dependency = models.CharField(max_length=50)
    sub_k_supply_chain_hidden = models.TextField()
    sub_k_suppply_chain = models.TextField()
    management_reserve_hidden = models.CharField(max_length=50)
    management_reserve = models.CharField(max_length=50)
    strategic_hidden = models.CharField(max_length=50)
    strategic = models.CharField(max_length=50)

    class Meta:
        # If MODE is dev, manage table, else do not
        managed = bool(os.getenv("MODE") == "dev")
        app_label = "score_calculator"
        db_table = "tiering_summary_helper"
