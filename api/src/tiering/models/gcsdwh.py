from django.db import models
from tiering.models.external_models import GCSDWHModel


class ProgramManagerMapping(GCSDWHModel):
    """This remote table maps PA Number to Program Manager. Program Manager is
    nullable in the source DB."""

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
        """Internal model info for vw_PSOFT_Project_Tree_PM contents in Tiering"""

        managed = False  # Created from a view. Don't remove.
        db_table = "vw_PSOFT_Project_Tree_PM"


##
## --------------------------------------------------------------------
##


class ContractManagerMapping(GCSDWHModel):
    """This remote table maps PA Number to Contract Manager. Contract Manger is
    nullable in the source table."""

    pa_number = models.CharField(
        db_column="PROJECT_ID", max_length=15, primary_key=True
    )
    contract_manager = models.CharField(
        db_column="CONTRACT_ADMIN", max_length=40, blank=True, null=True
    )
    contract_manager_id = models.CharField(
        db_column="EMPLID", max_length=40, blank=True, null=True
    )
    business_unit_gl = models.CharField(
        db_column="BUSINESS_UNIT_GL", max_length=5, blank=True, null=True
    )
    descr = models.CharField(db_column="DESCR", max_length=30, blank=True, null=True)
    bus_area = models.CharField(
        db_column="BUS_AREA", max_length=2, blank=True, null=True
    )
    prodline = models.CharField(
        db_column="PRODLINE", max_length=2, blank=True, null=True
    )
    contract_num = models.CharField(
        db_column="CONTRACT_NUM", max_length=25, blank=True, null=True
    )
    name = models.CharField(db_column="NAME", max_length=40, blank=True, null=True)
    project_type = models.CharField(
        db_column="PROJECT_TYPE", max_length=5, blank=True, null=True
    )
    ca_status = models.CharField(
        db_column="CA_STATUS", max_length=24, blank=True, null=True
    )
    start_dt = models.DateField(db_column="START_DT", blank=True, null=True)
    end_dt = models.DateField(db_column="END_DT", blank=True, null=True)
    ca_line_price = models.FloatField(db_column="CA_LINE_PRICE", blank=True, null=True)
    limit_amt_bil = models.FloatField(db_column="LIMIT_AMT_BIL", blank=True, null=True)
    po_ref = models.CharField(db_column="PO_REF", max_length=30, blank=True, null=True)
    creation_sysdate = models.DateTimeField(
        db_column="CREATION_SYSDATE", blank=True, null=True
    )
    cas_apply_sw = models.CharField(
        db_column="CAS_APPLY_SW", max_length=1, blank=True, null=True
    )
    tina_dt = models.DateTimeField(db_column="TINA_DT", blank=True, null=True)
    business_unit_ca = models.CharField(
        db_column="BUSINESS_UNIT_CA", max_length=5, blank=True, null=True
    )
    mast_contr_id = models.CharField(
        db_column="MAST_CONTR_ID", max_length=25, blank=True, null=True
    )
    hs_prime_sub_cd = models.CharField(
        db_column="HS_PRIME_SUB_CD", max_length=1, blank=True, null=True
    )
    contract_descr = models.CharField(
        db_column="CONTRACT_DESCR", max_length=30, blank=True, null=True
    )
    hs_closeout_status = models.CharField(
        db_column="HS_CLOSEOUT_STATUS", max_length=3, blank=True, null=True
    )
    hs_dms_code = models.CharField(
        db_column="HS_DMS_CODE", max_length=4, blank=True, null=True
    )
    hs_sitd_bklog = models.FloatField(db_column="HS_SITD_BKLOG", blank=True, null=True)
    hs_sitd_unf_bklog = models.FloatField(
        db_column="HS_SITD_UNF_BKLOG", blank=True, null=True
    )
    contract_type = models.CharField(
        db_column="CONTRACT_TYPE", max_length=15, blank=True, null=True
    )
    pymnt_terms_cd = models.CharField(
        db_column="PYMNT_TERMS_CD", max_length=5, blank=True, null=True
    )

    class Meta:
        """Internal model info for vw_LV_PeopleSoft_Contracts contents in Tiering"""

        managed = False  # Created from a view. Don't remove.
        db_table = "vw_LV_PeopleSoft_Contracts"


##
## --------------------------------------------------------------------
##


class HomeCASMapping(GCSDWHModel):
    """This remove table contains information about SAS employees."""

    employee_id = models.CharField(
        db_column="Employee_ID", max_length=11, primary_key=True
    )
    employee_name = models.CharField(
        db_column="Employee_Name", max_length=100, blank=True, null=True
    )
    employee_email = models.CharField(
        db_column="Employee_email", max_length=70, blank=True, null=True
    )
    company = models.CharField(
        db_column="Company", max_length=5, blank=True, null=True
    )
    segment = models.CharField(
        db_column="SEGMENT", max_length=5, blank=True, null=True
    )

    class Meta:
        """Internal model info for vw_PMO_SAS_Home_CAS contents in Tiering"""

        managed = False  # Created from a view. Don't remove.
        db_table = "vw_PMO_SAS_Home_CAS"
