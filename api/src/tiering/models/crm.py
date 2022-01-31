from django.db import models
from tiering.models.external_models import CRMModel


class CRM(CRMModel):
    """ Local representation of the remote view PM_CRM_OPPORTUNITY_TIER_VIEW
        located in FDW. Contains data relevant to pursuits. """

    estimated_value = models.DecimalField(
        db_column="ESTIMATED_VALUE", max_digits=14, decimal_places=2
    )
    business_arrange = models.CharField(
        db_column="ELOGIC_BUSINESS_ARRANGE_NAME", max_length=200
    )
    competition_type = models.CharField(
        db_column="L3T_SOLE_SOURCE_NAME", max_length=200
    )
    contract_type = models.CharField(
        db_column="ELOGIC_CONTRACT_TYPE_NAME", max_length=200
    )
    opportunity_id = models.CharField(
        db_column="ELOGIC_OPPORTUNITY_ID", max_length=600, primary_key=True
    )
    business_area = models.CharField(
        db_column="ELOGIC_BUSINESS_AREA_NAME", max_length=200
    )
    place_of_performance = models.CharField(
        db_column="PLACE_OF_PERFORMANCE_NAME", max_length=200
    )
    commercial_govt = models.CharField(
        db_column="ELOGIC_COMMERCIAL_GOVT_NAME", max_length=40
    )
    opportunity_status = models.CharField(
        db_column="STATUS_CODE_NAME", max_length=200, null=True
    )
    opportunity_name = models.CharField(
        db_column="OPPORTUNITY_NAME", max_length=200, null=True
    )
    created_date = models.DateField(db_column="CREATED_ON", blank=True, null=True)
    modified_date = models.DateField(
        db_column="ELOGIC_USER_MODIFIED_ON", blank=True, null=True
    )
    owner_name = models.TextField(db_column="OWNER_ID_NAME", blank=True, null=True)
    owner_email = models.TextField(
        db_column="OWNER_INTERNALEMAILADDRESS", blank=True, null=True
    )
    stage = models.TextField(db_column="ELOGIC_SALES_STAGE_NAME", blank=True, null=True)
    opportunity_type = models.TextField(
        db_column="ELOGIC_AWARD_TYPE_NAME", blank=True, null=True
    )
    aggregation_category_name = models.TextField(
        db_column="ELOGIC_AGGREGATIONCATEGORYNAME", blank=True, null=True
    )
    contracting_customer_name = models.TextField(
        db_column="ELOGIC_CONTRACTINGCUSTOMERNAME", blank=True, null=True
    )
    end_customer_name = models.TextField(
        db_column="ELOGIC_END_CUSTOMER_NAME", blank=True, null=True
    )
    corporate_campaignidname = models.TextField(
        db_column="L3T_CORPORATE_CAMPAIGNIDNAME", blank=True, null=True
    )
    stepname = models.TextField(
        db_column="STEPNAME", blank=True, null=True
    )

    class Meta(CRMModel.Meta):
        managed = False  # Read-Only connection to FDW.
        db_table = '"busana"."PM_CRM_OPPORTUNITY_TIER_VIEW"'
