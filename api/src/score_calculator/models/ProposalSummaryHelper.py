import os
from django.db import models


class ProposalSummaryHelper(models.Model):
    """Schema of the ProposalSummaryHelper."""
    weight = models.FloatField()
    score = models.IntegerField()
    proposal_contract_type_hidden = models.CharField(max_length=50)
    proposal_contract_type = models.CharField(max_length=50)
    strategic_importance_hidden = models.CharField(max_length=50)
    strategic_importance = models.CharField(max_length=50)
    program_type_hidden = models.TextField()
    program_type = models.TextField()
    solution_type_hidden = models.TextField()
    solution_type = models.TextField()
    teaming_content_hidden = models.TextField()
    teaming_content = models.TextField()
    international_domestic_commercial_hidden = models.TextField()
    international_domestic_commercial = models.TextField()
    total_discretionary_investment_hidden = models.TextField()
    total_discretionary_investment = models.TextField()
    sole_source_hidden = models.TextField()
    sole_source = models.TextField()
    l3harris_role_hidden = models.TextField()
    l3harris_role = models.TextField()

    class Meta:
        # If MODE is dev, manage table, else do not
        managed = bool(os.getenv("MODE") == "dev")
        app_label = "score_calculator"
        db_table = "tiering_proposal_summary_helper"
