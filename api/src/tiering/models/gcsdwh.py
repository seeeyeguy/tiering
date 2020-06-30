# This is an auto-generated Django model module.
# You'll have to do the following manually to clean this up:
#   * Rearrange models' order
#   * Make sure each model has one field with primary_key=True
#   * Make sure each ForeignKey has `on_delete` set to the desired behavior.
#   * Remove `managed = False` lines if you wish to allow Django to create, modify, and delete the table
# Feel free to rename the models, but don't rename db_table values or field names.
from django.db import models
from tiering.models.external_models import GCSDWHModel


class ProgramManagerMapping(GCSDWHModel):
    """This remote table maps PA Number to Program Manager."""

    pa_number = models.CharField(
        db_column="PROJECT_ID", max_length=15, primary_key=True
    )
    project_desc = models.CharField(
        db_column="PROJECT_DESC", max_length=50, blank=True, null=True
    )
    project_status = models.CharField(
        db_column="PROJECT_STATUS", max_length=1, blank=True, null=True
    )
    contract_number = models.CharField(
        db_column="CONTRACT_NUMBER", max_length=50, blank=True, null=True
    )
    contract_status = models.CharField(
        db_column="CONTRACT_STATUS", max_length=20, blank=True, null=True
    )
    project_type = models.CharField(
        db_column="PROJECT_TYPE", max_length=10, blank=True, null=True
    )
    contr_value = models.DecimalField(
        db_column="Contr Value", max_digits=19, decimal_places=4, blank=True, null=True
    )
    opunit = models.CharField(db_column="OPUNIT", max_length=10, blank=True, null=True)
    opunit_desc = models.CharField(
        db_column="OPUNIT_DESC", max_length=30, blank=True, null=True
    )
    bu_gl = models.CharField(db_column="BU_GL", max_length=5, blank=True, null=True)
    bu_pc = models.CharField(db_column="BU_PC", max_length=5, blank=True, null=True)
    ba = models.CharField(db_column="BA", max_length=10, blank=True, null=True)
    ba_desc = models.CharField(
        db_column="BA_DESC", max_length=30, blank=True, null=True
    )
    pl = models.CharField(db_column="PL", max_length=10, blank=True, null=True)
    pl_desc = models.CharField(
        db_column="PL_DESC", max_length=30, blank=True, null=True
    )
    rptunit_desc = models.CharField(
        db_column="RPTUNIT_DESC", max_length=30, blank=True, null=True
    )
    opunit_abbrev = models.CharField(
        db_column="OPUNIT_ABBREV", max_length=10, blank=True, null=True
    )
    program_manager = models.CharField(
        db_column="PM Name", max_length=255, blank=True, null=True
    )
    pa_start_date = models.DateTimeField(
        db_column="PA Start Date", blank=True, null=True
    )
    pa_end_date = models.DateTimeField(db_column="PA End Date", blank=True, null=True)
    evms_rptg = models.CharField(
        db_column="EVMS_RPTG", max_length=1, blank=True, null=True
    )

    class Meta(GCSDWHModel.Meta):
        db_table = "vw_PSOFT_Project_Tree_PM"
