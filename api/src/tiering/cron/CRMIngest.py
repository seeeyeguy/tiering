from datetime import date
import json

from django.db import transaction, IntegrityError, DatabaseError

import reversion

from tiering.models import CRM, CRMIngestLog
from tiering.utils.crm_utils import (
    get_crm_opportunity_type,
    get_crm_sector,
    get_crm_business_arrangement,
    get_crm_competition_type,
    get_crm_contract_type,
)
from tiering.settings import DEV_ENGINEERS, RUN_CRM_INGEST
from score_calculator.models.ProjectTable import (
    LOGGER,
    ProjectTable,
    SOURCE_CRM,
    PROJECT_TYPE_PROPOSAL,
)
from score_calculator.utils.notification import send_email

# The initial date used for ingesting records the first time
# the script is ran.
INITIAL_START_DATE = date(2021, 1, 1)


def get_next_ingest_date_range():
    """ Return the next date range used for ingesting
        new crm records.

        Accepts:
        * None

        Returns:
        * A Tuple containing the start_date and the end_date for
        the CRM ingest to be ran on.
    """
    try:

        start_date = (
            CRMIngestLog.objects.filter(ingest_failed=False)
            .order_by("-date_job_run")
            .first()
            .date_job_run
        )

    except (AttributeError, Exception):
        # Will occur the first time the script is
        # ran due to the table being empty
        start_date = INITIAL_START_DATE

    end_date = date.today()

    return (start_date, end_date)


def crm_record_should_be_ingested(crm_record):
    """ Determines if a CRM record/entry is a suitable candidate
        for ingesting.

        Accepts:
        * crm_record:

        Returns:
        * A boolean value that indicates if a CRM record should
        be ingested
    """
    # There are several cases we will check to determine
    # if a CRM record should be rejected

    # Case #1: There is already an entry in Tiering with the same
    # opportunity id.
    if ProjectTable.objects.filter(opportunity_id=crm_record.opportunity_id).count():
        return False

    # Case #2: The proposal isn't being worked on.
    if crm_record.opportunity_status not in "In Progress" and "Competitive Pricing":
        return False

    # Case #3: There is no stage information or the stage
    # is currently at Gate 0
    if not crm_record.stage or "0-Lead/Prospect" in crm_record.stage:
        return False

    # Case #4: Sector not found, so crm_record is not SAS.
    if get_crm_sector(crm_record.business_area) is None:
        return False

    return True


def run():
    """ This script is responsible for ingesting CRM records
        into Tiering
    """

    if RUN_CRM_INGEST:

        LOGGER.info("Running CRM Ingest Script")

        # Set inital value for ingest fail flag
        ingest_failed = False
        # Get the start_date and end_date for the
        # CRM created date range query
        start_date, end_date = get_next_ingest_date_range()

        LOGGER.info(
            "Date range for ingest: start_date=%s end_date=%s", start_date, end_date
        )

        # Will store all ProjectTable objects that will be ingested
        # with CRM data.
        projects = []

        # Error message (will collect any errors during ingest)
        error_message = ""
        try:

            # Get all CRM records in the date range
            crm_records_in_range = (
                CRM.objects.exclude(created_date__isnull=True)
                .filter(created_date__range=[start_date, end_date])
                .order_by("-created_date")
            )

            LOGGER.info("CRM records in range: %s", len(crm_records_in_range))

            # CRM has many entries for the same opportunity id, so we have
            # to do some de-duplication
            unique_crm_ids = crm_records_in_range.values_list(
                "opportunity_id", flat=True
            ).distinct()

            # List of CRM records that Tiering will ingest
            crm_records_to_ingest = []

            LOGGER.info("Unique crm ids: %d", len(unique_crm_ids))

            for crm_id in unique_crm_ids:

                # Get the most recent CRM record for the crm_id being evaluated
                crm_record = crm_records_in_range.filter(opportunity_id=crm_id).first()

                if crm_record_should_be_ingested(crm_record):
                    crm_records_to_ingest.append(crm_record)

            LOGGER.info(
                "Number of CRM records to ingest: %d", len(crm_records_to_ingest)
            )

            # Create ProjectTable objects for each of the crm records to ingest
            for crm_record in crm_records_to_ingest:

                projects.append(
                    ProjectTable(
                        proj_description=crm_record.opportunity_name,
                        opportunity_id=crm_record.opportunity_id,
                        project_type=PROJECT_TYPE_PROPOSAL,
                        segment="SAS",
                        sector=get_crm_sector(crm_record.business_area),
                        program_manager=crm_record.owner_name,
                        program_manager_email=crm_record.owner_email,
                        proposal_contract_type=get_crm_contract_type(
                            crm_record.contract_type
                        ),
                        l3harris_role=get_crm_business_arrangement(
                            crm_record.business_arrange
                        ),
                        annual_revenue_in_millions=crm_record.estimated_value / 1000000
                        if crm_record.estimated_value
                        else None,
                        last_edited_by="Tiering Automated Ingest",
                        sole_source=get_crm_competition_type(
                            crm_record.competition_type
                        ),
                        opportunity_type=get_crm_opportunity_type(
                            crm_record.opportunity_type
                        ),
                        is_active=True,
                        is_active_locked=False,
                        original_source=SOURCE_CRM,
                    )
                )
            try:
                LOGGER.info("Creating %d rows in Tiering", len(projects))

                # Using atomic block to ensure every db operation is completed
                # safely
                with transaction.atomic():
                    for project in projects:
                        with reversion.create_revision():
                            project.save()
                            reversion.set_comment(
                                "%s (%s)"
                                % (project.last_edited_at, project.last_edited_by)
                            )
                            try:

                                send_email(
                                    project,
                                    "crm_ingest",
                                    TO=[project.program_manager_email],
                                )
                            except (IndexError, TypeError, Exception) as exc:
                                LOGGER.error(
                                    "Failed to send email for project:%s",
                                    project.proj_description,
                                )

            except (IntegrityError, DatabaseError, Exception) as exc:
                LOGGER.error("CRM Ingest failed due to the following error: %s", exc)
                ingest_failed = True
                error_message = f"{error_message} Error:{exc}"

        except Exception as exc:
            LOGGER.error(
                """
                The following error: %s, ocurred when ingesting CRM records.
                """,
                exc,
            )
            ingest_failed = True
            error_message = f"{error_message} Error:{exc}"

        # If ingest failed send email to team
        if ingest_failed:
            try:

                LOGGER.info("CRM Ingest failed sending email to devs.")
                email_list = json.loads(DEV_ENGINEERS)
                send_email(
                    None,
                    use_case="crm_failure",
                    TO=email_list,
                    force_send_email=False,
                    message_details=error_message,
                )

            except (IndexError, TypeError, Exception) as exc:

                LOGGER.error(
                    """
                    The following error occurred %s;
                    while sending notification email to dev engineers.
                    """,
                    exc,
                )
        else:
            LOGGER.info("Ingested %s projects into Tiering from CRM", len(projects))
        # Log the ingest
        CRMIngestLog.objects.create(
            date_job_run=date.today(),
            ingest_start_date=start_date,
            ingest_end_date=end_date,
            ingested_row_count=len(projects),
            ingest_failed=ingest_failed,
        )
