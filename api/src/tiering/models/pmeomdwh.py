from django.db import models
from tiering.models.external_models import PMEOMDWHModel


class PMEOMDWHMapping(PMEOMDWHModel):
    """This remote table maps the PMEO Metadata View with
       its corresponding fields."""

    pid = models.IntegerField(primary_key=True)
    project_id = models.TextField(db_column="project_id")
    project_name = models.TextField(db_column="project_name", blank=True, null=True)
    project_status = models.TextField(db_column="project_status", blank=True, null=True)
    contract_type = models.TextField(db_column="contract_type", blank=True, null=True)
    cas410 = models.TextField(db_column="cas410", blank=True, null=True)
    contract_id = models.TextField(db_column="contract_id", blank=True, null=True)
    contract_value = models.TextField(db_column="contract_value", blank=True, null=True)
    start_dt = models.DateTimeField(db_column="start_dt", blank=True, null=True)
    end_dt = models.DateTimeField(db_column="end_dt", blank=True, null=True)
    segment = models.TextField(db_column="segment", blank=True, null=True)
    sector = models.TextField(db_column="sector", blank=True, null=True)
    division = models.TextField(db_column="division", blank=True, null=True)
    business = models.TextField(db_column="business", blank=True, null=True)
    major_project = models.TextField(db_column="major_project", blank=True)
    project_manager = models.TextField(
        db_column="project_manager", blank=True, null=True
    )
    project_manager_email = models.TextField(
        db_column="project_manager_email", blank=True, null=True
    )
    finance_manager = models.TextField(
        db_column="finance_manager", blank=True, null=True
    )
    finance_manager_email = models.TextField(
        db_column="finance_manager_email", blank=True, null=True
    )
    contract_manager = models.TextField(
        db_column="contract_manager", blank=True, null=True
    )
    contract_manager_email = models.TextField(
        db_column="contract_manager_email", blank=True, null=True
    )

    def __str__(self):
        return f"{self.project_name} ({self.project_id})"

    class Meta(PMEOMDWHModel.Meta):
        managed = False  # Created from a view. Don't remove.
        db_table = "pmeo_metadata_view"
