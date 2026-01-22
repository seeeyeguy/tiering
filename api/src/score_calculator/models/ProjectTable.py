import os
import logging

from datetime import timezone as tz
from django.db import models, transaction, IntegrityError, DatabaseError
from django.core.exceptions import ValidationError
import reversion

import score_calculator
from tiering.models.pmeomdwh import PMEOMDWHMapping
from tiering.models.crm import CRM
from tiering.utils.crm_utils import (
    get_crm_competition_type,
    get_crm_contract_type,
    get_crm_business_arrangement,
    get_crm_division,
    get_crm_opportunity_type,
    get_crm_sector,
    get_crm_segment,
    get_email_from_name,
)
from tiering.utils.pmeo_utils import get_mapped_tiering_value


SOURCE_USER_ENTERED = "User-Entered"
SOURCE_PMEO = "PMEO"
SOURCE_CRM = "CRM"
SOURCE_FDW = "FDW"
SOURCE_GCS = "GCS"

PROJECT_TYPE_PROGRAM = "Pgm"
PROJECT_TYPE_PROPOSAL = "Proposal"
PROJECT_TYPE_IRAD = "IRAD"

MILL = 1000000

LOGGER = logging.getLogger(__name__)


@reversion.register()
class ProjectTable(models.Model):
    """Schema of the ProjectTable."""

    annual_oi_annual_gross_margin_in_millions = models.FloatField(null=True)
    annual_revenue_in_millions = models.FloatField(null=True)
    auto_tier = models.IntegerField(null=True)
    business_unit = models.TextField(blank=True, null=True)
    calculated_tier = models.IntegerField(null=True)
    capital_proposal = models.FloatField(blank=True, null=True)
    combined_score = models.FloatField(null=True)
    comments = models.TextField(blank=True, null=True)
    contract_number = models.CharField(max_length=50, blank=True, null=True)
    contract_type = models.TextField(blank=True, null=True)
    contract_value = models.FloatField(null=True)
    contracts_manager = models.TextField(blank=True, null=True)
    contracts_manager_email = models.TextField(blank=True, null=True)
    customer = models.TextField(blank=True, null=True)
    dependency = models.TextField(blank=True, null=True)
    direct_sales = models.FloatField(blank=True, null=True)
    division = models.TextField(blank=True, null=True)
    end_date = models.DateTimeField(null=True)
    final_tier = models.IntegerField(null=True)
    finance_manager = models.TextField(blank=True, null=True)
    finance_manager_email = models.TextField(blank=True, null=True)
    cost_score = models.FloatField(null=True)
    oi_score = models.FloatField(null=True)
    rev_score = models.FloatField(null=True)
    impact = models.FloatField(null=True)
    international_domestic_commercial = models.TextField(blank=True, null=True)
    is_active = models.BooleanField()
    is_active_locked = models.BooleanField()
    l3harris_role = models.TextField(blank=True, null=True)
    last_edited_at = models.DateTimeField(auto_now=True)
    last_edited_by = models.CharField(max_length=128)
    mp = models.CharField(max_length=50, blank=True, null=True)
    mr = models.TextField(blank=True, null=True)
    opportunity_id = models.TextField(blank=True, null=True)
    original_source = models.CharField(max_length=20)
    override_tier = models.IntegerField(null=True)
    pa_number = models.CharField(max_length=50, blank=True, null=True)
    program_manager = models.TextField(blank=True, null=True)
    program_manager_email = models.TextField(blank=True, null=True)
    bd_manager = models.TextField(blank=True, null=True)
    bd_manager_email = models.TextField(blank=True, null=True)
    program_type = models.TextField(blank=True, null=True)
    proj_description = models.CharField(max_length=256, blank=True, null=True)
    project_type = models.CharField(max_length=50)
    proposal_contract_type = models.TextField(blank=True, null=True)
    proposed_tier = models.IntegerField(null=True)
    proposed_tier_justification = models.TextField(blank=True, null=True)
    risk = models.FloatField(null=True)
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
    strategic_beachhead = models.TextField(blank=True, null=True)
    opportunity_type = models.TextField(blank=True, null=True)
    associated_etr = models.CharField(max_length=256, null=True)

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
        try:
            with transaction.atomic():
                self.save()
        except (IntegrityError, DatabaseError, Exception) as exc:
            LOGGER.error("An error ocurred when saving: %s", exc)

        # Re-enable auto-now update
        ProjectTable._meta.get_field("last_edited_at").auto_now = True

    def set_final_tier(self):
        """Function to set the final tier based on tier priority."""

        if self.override_tier:
            self.final_tier = self.override_tier
        elif self.proposed_tier and self.proposed_tier_justification:
            self.final_tier = self.proposed_tier
        elif self.calculated_tier:
            self.final_tier = self.calculated_tier
        else:
            self.final_tier = self.auto_tier

    # pylint: disable=too-many-statements
    # pylint: disable=too-many-branches
    def update_external_fields(self, save=False):
        """Update external fields from either PMEO (Programs) or
        CRM (Proposals)"""

        # Abort if running in test mode (external tables don't exist there)
        if os.getenv("ENV") == "test":
            return self

        if self.project_type in [PROJECT_TYPE_PROGRAM]:
            # Use PMEO MD to update fields
            try:
                pmeo_object = PMEOMDWHMapping.objects.filter(
                    project_id=self.pa_number
                ).first()

                if not pmeo_object:
                    raise PMEOMDWHMapping.DoesNotExist(
                        f"PMEO entry does not exist for project id={self.pa_number}"
                    )

                # Only overwrite fields if PMEO data is not null
                def set_value(prev, curr):
                    return curr if curr else prev

                self.proj_description = set_value(
                    self.proj_description, pmeo_object.project_name
                )

                self.segment = set_value(
                    self.segment,
                    get_mapped_tiering_value("Segment", pmeo_object.segment),
                )
                self.sector = set_value(
                    self.sector, get_mapped_tiering_value("Sector", pmeo_object.sector)
                )
                self.division = set_value(
                    self.division,
                    get_mapped_tiering_value("Division", pmeo_object.division),
                )
                self.business_unit = set_value(self.business_unit, pmeo_object.business)
                self.mp = set_value(self.mp, pmeo_object.major_project)
                self.contract_type = set_value(
                    self.contract_type,
                    get_mapped_tiering_value(
                        "Contract Type", pmeo_object.contract_type
                    ),
                )

                self.contracts_manager = set_value(
                    self.contracts_manager, pmeo_object.contract_manager
                )
                self.finance_manager = set_value(
                    self.finance_manager, pmeo_object.finance_manager
                )
                self.program_manager = set_value(
                    self.program_manager, pmeo_object.project_manager
                )
                self.bd_manager = "Not Specified"
                self.contracts_manager_email = set_value(
                    self.contracts_manager_email, pmeo_object.contract_manager_email
                )
                self.finance_manager_email = set_value(
                    self.finance_manager_email, pmeo_object.finance_manager_email
                )
                self.program_manager_email = set_value(
                    self.program_manager_email, pmeo_object.project_manager_email
                )
                self.bd_manager_email = ""
                self.contract_value = set_value(
                    self.contract_value, pmeo_object.contract_value
                )

                self.start_date = set_value(self.start_date, pmeo_object.start_dt)
                self.end_date = set_value(self.end_date, pmeo_object.end_dt)

                # Make datetimes timezone aware due to django setting: USE_TZ = True
                self.start_date = (
                    (self.start_date).replace(tzinfo=tz.utc)
                    if self.start_date
                    else self.start_date
                )
                self.end_date = (
                    (self.end_date).replace(tzinfo=tz.utc)
                    if self.end_date
                    else self.end_date
                )

                if pmeo_object.project_status == "active":
                    self.is_active = True

                else:
                    self.is_active = False

            except PMEOMDWHMapping.DoesNotExist:
                # Record does not exist in PMEO, nothing to do.
                pass

            # Calculate auto-tier value. To avoid a circular dependency with the
            # imports, the function call has to be done this way.
            # pylint: disable=line-too-long
            self.auto_tier = (
                score_calculator.utils.tiering_calculation.calculate_auto_tier(
                    self.contract_type,
                    self.contract_value,
                    self.start_date,
                    self.end_date,
                )
            )

            # Set final tier based on tier priority.
            self.set_final_tier()

            if save:
                self.save_without_date_update()

        elif self.project_type in [PROJECT_TYPE_PROPOSAL]:
            # Use CRM to update fields
            try:
                self.opportunity_id = str(self.opportunity_id).upper()
                crm_object = (
                    CRM.objects.filter(opportunity_id=self.opportunity_id)
                    .order_by("modified_date")
                    .last()
                )

                if not crm_object:
                    raise CRM.DoesNotExist(
                        f"CRM entry does not exist for crm_id={self.opportunity_id}"
                    )

                self.sole_source = get_crm_competition_type(crm_object.competition_type)
                self.contract_type = get_crm_contract_type(crm_object.contract_type)
                self.l3harris_role = get_crm_business_arrangement(
                    crm_object.business_arrange
                )
                crm_segment = get_crm_segment(crm_object.business_area)
                self.segment = crm_segment if crm_segment else self.segment
                crm_sector = get_crm_sector(crm_object.business_area)
                self.sector = crm_sector if crm_sector else self.sector
                crm_division = get_crm_division(crm_object.business_area)
                self.division = crm_division if crm_division else self.division
                self.proj_description = crm_object.opportunity_name

                # Dividing by 1 million because this will be in a field
                # where it states the proposed value is in 'millions'
                self.annual_revenue_in_millions = crm_object.estimated_value / MILL

                self.opportunity_type = get_crm_opportunity_type(
                    crm_object.opportunity_type
                )
                if crm_object.opportunity_status == "active":
                    self.is_active = True
                else:
                    self.is_active = False
                self.program_manager = "Not Specified"
                self.program_manager_email = ""
                self.bd_manager = crm_object.owner_name
                self.bd_manager_email = crm_object.owner_email
                if not self.bd_manager_email:
                    self.bd_manager_email = get_email_from_name(self.bd_manager)

                # Set final tier based on tier priority.
                self.set_final_tier()

            except CRM.DoesNotExist:
                # Record does not exist in CRM, nothing to do.
                pass

            if save:
                self.save_without_date_update()

        elif self.project_type in [PROJECT_TYPE_IRAD]:
            return self

        else:
            # Invalid project type, should never happen at time of writing this code.
            raise ValidationError(
                (
                    f"Invalid project_type {self.project_type}."
                    "\nHint: If you are adding a new Project Type, "
                    "add it to ProjectTable.update_manager_emails "
                    "along with code to update any relevant "
                    "manager fields."
                )
            )

        return self

    class Meta:
        """Meta of the ProjectTable class."""

        # If MODE is dev, manage table, else do not
        managed = True
        db_table = "tiering_projects_all_columns"
        app_label = "score_calculator"
