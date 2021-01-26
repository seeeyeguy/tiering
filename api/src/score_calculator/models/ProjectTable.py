from django.db import models
import reversion


SOURCE_USER_ENTERED = "User-Entered"
SOURCE_PIMT = "PIMT"


@reversion.register()
class ProjectTable(models.Model):
    """Schema of the ProjectTable."""

    annual_oi_annual_gross_margin_in_millions = models.FloatField(blank=True, null=True)
    annual_revenue_in_millions = models.FloatField(blank=True, null=True)
    business_unit = models.TextField(blank=True, null=True)
    calculated_tier = models.IntegerField(blank=True, null=True)
    capital_proposal = models.FloatField(blank=True, null=True)
    combined_score = models.IntegerField(blank=True, null=True)
    comments = models.TextField(blank=True, null=True)
    contract_number = models.CharField(max_length=50, blank=True, null=True)
    contract_type = models.TextField(blank=True, null=True)
    contract_value = models.FloatField(blank=True, null=True)
    contracts_manager = models.TextField(blank=True, null=True)
    contracts_manager_email = models.TextField(blank=True, null=True)
    customer = models.TextField(blank=True, null=True)
    dependency = models.TextField(blank=True, null=True)
    direct_sales = models.FloatField(blank=True, null=True)
    division = models.TextField(blank=True, null=True)
    end_date = models.DateTimeField(null=True)
    final_tier = models.IntegerField(blank=True, null=True)
    finance_manager = models.TextField(blank=True, null=True)
    finance_manager_email = models.TextField(blank=True, null=True)
    fy19_cost_score = models.FloatField(blank=True, null=True)
    fy19_oi_score = models.FloatField(blank=True, null=True)
    fy19_rev_score = models.FloatField(blank=True, null=True)
    impact = models.FloatField(blank=True, null=True)
    international_domestic_commercial = models.TextField(blank=True, null=True)
    irad_current_fy_cost = models.FloatField(blank=True, null=True)
    irad_proposal = models.FloatField(blank=True, null=True)
    is_active = models.BooleanField()
    is_active_locked = models.BooleanField()
    l3harris_role = models.TextField(blank=True, null=True)
    last_edited_at = models.DateTimeField(auto_now=True)
    last_edited_by = models.CharField(max_length=128)
    mp = models.CharField(max_length=50, blank=True, null=True)
    mr = models.TextField(blank=True, null=True)
    opportunity_id = models.TextField(blank=True, null=True)
    original_source = models.CharField(max_length=20)
    override_tier = models.IntegerField(blank=True, null=True)
    pa_number = models.CharField(max_length=50, blank=True, null=True)
    program_manager = models.TextField(blank=True, null=True)
    program_manager_email = models.TextField(blank=True, null=True)
    program_type = models.TextField(blank=True, null=True)
    proj_description = models.CharField(max_length=256, blank=True, null=True)
    project_type = models.CharField(max_length=50)
    proposal_contract_type = models.TextField(blank=True, null=True)
    proposed_tier = models.IntegerField(blank=True, null=True)
    proposed_tier_justification = models.TextField(blank=True, null=True)
    risk = models.FloatField(blank=True, null=True)
    schedule = models.TextField(blank=True, null=True)
    sector = models.TextField()
    segment = models.CharField(max_length=50)
    sole_source = models.TextField(blank=True, null=True)
    solution_type = models.TextField(blank=True, null=True)
    start_date = models.DateTimeField(null=True)
    strategic = models.TextField(blank=True, null=True)
    strategic_importance = models.TextField(blank=True, null=True)
    sub_k_sc = models.TextField(blank=True, null=True)
    teaming_content = models.TextField(blank=True, null=True)
    technical = models.TextField(blank=True, null=True)
    total_discretionary_investment = models.TextField(blank=True, null=True)

    def __str__(self):
        return_result = ""
        if self.pa_number and self.proj_description:
            return_result = (
                f"{self.proj_description} ({self.pa_number}) "
                f"[{self.last_edited_by} @ {self.last_edited_at}]"
            )
        elif self.proj_description:
            return_result = (
                f"{self.proj_description} (???) "
                f"[{self.last_edited_by} @ {self.last_edited_at}]"
            )
        elif self.pa_number:
            return_result = (
                f"??? ({self.pa_number}) "
                f"[{self.last_edited_by} @ {self.last_edited_at}]"
            )
        else:
            return_result = (
                "??? (???) " f"[{self.last_edited_by} @ {self.last_edited_at}]"
            )
        return return_result

    def save_without_date_update(self):
        """Function avoids altering the date before saving."""
        # Disable auto-now update
        ProjectTable._meta.get_field("last_edited_at").auto_now = False

        # Perform normal save
        self.save()

        # Re-enable auto-now update
        ProjectTable._meta.get_field("last_edited_at").auto_now = True

    class Meta:
        """Meta of the ProjectTable class."""

        # If MODE is dev, manage table, else do not
        managed = True
        db_table = "tiering_projects_all_columns"
        app_label = "score_calculator"
