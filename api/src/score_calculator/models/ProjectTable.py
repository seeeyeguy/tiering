from django.db import models


class ProjectTable(models.Model):
    opportunity_id = models.TextField(blank=True, null=True)
    contract_number = models.CharField(max_length=50, blank=True, null=True)
    pa_number = models.CharField(max_length=50, blank=True, null=True)
    proj_description = models.TextField()
    segment = models.CharField(max_length=50)
    sector = models.TextField()
    division = models.TextField(blank=True, null=True)
    mp = models.CharField(max_length=50, blank=True, null=True)
    project_type = models.CharField(max_length=50)
    irad_current_fy_cost = models.FloatField(blank=True, null=True)
    fy19_cost_score = models.FloatField(blank=True, null=True)
    annual_revenue_in_millions = models.FloatField(blank=True, null=True)
    fy19_rev_score = models.FloatField(blank=True, null=True)
    annual_oi_annual_gross_margin_in_millions = models.TextField(blank=True, null=True)
    fy19_oi_score = models.FloatField(blank=True, null=True)
    contract_type = models.TextField(blank=True, null=True)
    contract_type_hidden = models.FloatField(blank=True, null=True)
    customer = models.TextField(blank=True, null=True)
    customer_hidden = models.FloatField(blank=True, null=True)
    schedule = models.TextField(blank=True, null=True)
    schedule_hidden = models.FloatField(blank=True, null=True)
    technical = models.TextField(blank=True, null=True)
    technical_hidden = models.FloatField(blank=True, null=True)
    dependency = models.TextField(blank=True, null=True)
    dependency_hidden = models.FloatField(blank=True, null=True)
    sub_k_sc = models.TextField(blank=True, null=True)
    sub_k_sc_hidden = models.FloatField(blank=True, null=True)
    mr = models.TextField(blank=True, null=True)
    mr_hidden = models.FloatField(blank=True, null=True)
    strategic = models.TextField(blank=True, null=True)
    strategic_hidden = models.FloatField(blank=True, null=True)
    impact = models.FloatField(blank=True, null=True)
    risk = models.FloatField(blank=True, null=True)
    combined_score = models.IntegerField(blank=True, null=True)
    calculated_tier = models.IntegerField(blank=True, null=True)
    proposed_tier = models.IntegerField(blank=True, null=True)
    proposed_tier_justification = models.TextField(blank=True, null=True)
    override_tier = models.IntegerField(blank=True, null=True)
    final_tier = models.IntegerField(blank=True, null=True)
    last_edited_by = models.CharField(max_length=128)
    last_edited_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField()

    def __str__(self):
        program_name_short = (
            self.proj_description
            if len(self.proj_description) <= 24
            else "%s..." % self.proj_description[:22]
        )
        if self.project_type.lower() == "irad":
            if self.irad_current_fy_cost:
                return "%s (IRAD) - $%.2f" % (
                    program_name_short,
                    1e6 * self.irad_current_fy_cost,
                )
            else:
                return "%s (IRAD) - ERR: NO COST GIVEN" % (program_name_short)
        elif self.project_type.lower() == "pgm":
            if (
                self.annual_revenue_in_millions
                and self.annual_oi_annual_gross_margin_in_millions
            ):
                return "%s (PRGM) - $%.2f" % (
                    program_name_short,
                    1e6 * self.annual_revenue_in_millions,
                )
            else:
                return "%s (PRGM) - ERR: NO COST GIVEN" % (program_name_short)

    class Meta:
        # If MODE is dev, manage table, else do not
        managed = True
        db_table = "tiering_projects_all_columns"
        app_label = "score_calculator"
        unique_together = ("proj_description",)
