from django.db import models
from tiering.models.external_models import PMEOMDWHModel


class PMEOMDWHMapping(PMEOMDWHModel):
    """This remote table maps the PMEO Metadata Flat View with
       its corresponding fields."""

    project_id = models.CharField(
        db_column="project_id", max_length=15, primary_key=True
    )
    project_name = models.CharField(
        db_column="project_name", max_length=50, blank=True, null=True
    )
    project_status = models.CharField(
        db_column="project_status", max_length=15, blank=True, null=True
    )
    project_type = models.CharField(
        db_column="project_type", max_length=15, blank=True, null=True
    )
    cas410 = models.CharField(
        db_column="cas410", max_length=15, blank=True, null=True
    )
    contract_id = models.CharField(
        db_column="contract_id", max_length=50, blank=True, null=True
    )
    contract_value = models.DecimalField(
        db_column="contract_value", max_digits=19, decimal_places=4, blank=True, null=True
    )
    start_dt = models.DateTimeField(
        db_column="start_dt", blank=True, null=True
    )
    end_dt = models.DateTimeField(
        db_column="end_dt", blank=True, null=True
    )
    segment = models.CharField(
        db_column="segment", max_length=50, blank=True, null=True
    )
    sector = models.CharField(
        db_column="sector", max_length=50, blank=True, null=True
    )
    division = models.CharField(
        db_column="division", max_length=50, blank=True, null=True
    )
    business = models.CharField(
        db_column="business", max_length=50, blank=True, null=True
    )
    project_manager = models.CharField(
        db_column="project_manager", max_length=50, blank=True, null=True
    )
    finance_manager = models.CharField(
        db_column="finance_manager", max_length=50, blank=True, null=True
    )
    contract_manager = models.CharField(
        db_column="contract_manager", max_length=50, blank=True, null=True
    )

    class Meta(PMEOMDWHModel.Meta):
        managed = False  # Created from a view. Don't remove.
        db_table = "prod.pmeo_metadata_flat"
