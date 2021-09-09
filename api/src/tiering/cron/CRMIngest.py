from datetime import date, datetime
import json

from django.db import transaction, IntegrityError, DatabaseError

import reversion

from tiering.models import CRM, CRMIngestLog
from tiering.utils.crm_utils import (
    get_crm_opportunity_type,
    get_crm_sector,
    get_crm_division,
    get_crm_business_arrangement,
    get_crm_competition_type,
    get_crm_contract_type,
)
from tiering.settings import (
    DEV_ENGINEERS,
    RUN_CRM_INGEST,
    CRM_START_DATE,
    CRM_SECTORS,
    CRM_DIVISIONS,
)
from score_calculator.models.ProjectTable import (
    LOGGER,
    ProjectTable,
    SOURCE_CRM,
    PROJECT_TYPE_PROPOSAL,
)
from score_calculator.utils.notification import send_email

# The initial date used for ingesting records the first time
# the script is ran.
# The original initial start date for CRM ingest was Jan 1, 2021.
DATE_FORMAT_STR = "%Y-%m-%d"


def get_next_ingest_date_range(
    init_start_date_str,
    force_start_date=False,
):
    """ Return the next date range used for ingesting
        new crm records.

        Accepts:
        * init_start_date: String of default initial date of form YYYY-MM-DD
        * force_start_date: Boolean to indicate whether ingest
            should begin from default_ingest_date regardless of
            whether a prior crm ingest occurred

        Returns:
        * A Tuple containing the start_date and the end_date for
        the CRM ingest to be ran on.
    """
    try:
        default_ingest_date = datetime.strptime(
            init_start_date_str, DATE_FORMAT_STR
        ).date()

        if force_start_date:
            start_date = default_ingest_date
        else:
            start_date = (
                CRMIngestLog.objects.filter(ingest_failed=False)
                .order_by("-date_job_run")
                .first()
                .date_job_run
            )

    except (AttributeError, Exception):
        # Will occur the first time the script is
        # ran due to the table being empty
        start_date = default_ingest_date

    end_date = date.today()

    if force_start_date:
        LOGGER.info(
            "Force ingest to use start date=%s", default_ingest_date
        )
    LOGGER.info(
        "Date range for ingest: start_date=%s end_date=%s", start_date, end_date
    )

    return (start_date, end_date)


def get_allowed_org_lists():
    """ Get list of Sectors and Divisions for which to ingest CRM records.
        Reads values from .env and ensures correct format.

    Accepts:
    * None

    Returns:
    * allowed_sectors: list of Sector names
    * allowed_divisions: list of Division names
    """

    allowed_sectors, allowed_divisions = None, None

    if not CRM_SECTORS or not CRM_DIVISIONS:
        LOGGER.error("CRM_SECTORS and/or CRM_SECTORS undefined")
        raise ValueError("CRM_SECTORS and/or CRM_SECTORS undefined")

    allowed_sectors = json.loads(CRM_SECTORS)
    allowed_divisions = json.loads(CRM_DIVISIONS)

    if not isinstance(allowed_sectors, list):
        LOGGER.error("CRM_SECTORS improperly formatted")
        raise ValueError("CRM_SECTORS improperly formatted")

    if not isinstance(allowed_sectors, list):
        LOGGER.error("CRM_DIVISIONS improperly formatted")
        raise ValueError("CRM_DIVISIONS improperly formatted")

    return allowed_sectors, allowed_divisions


def crm_record_should_be_ingested(crm_record, allowed_sectors, allowed_divisions):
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
    if crm_record.opportunity_status not in ("In Progress", "Competitive Pricing"):
        return False

    # Case #3: There is no stage information or the stage
    # is currently at Gate 0
    if not crm_record.stage or "0-Lead/Prospect" in crm_record.stage:
        return False

    # Case #4a: Sector not found, so crm_record is not SAS.
    # Case #4b: Sector is not in list of allowed Sector values.
    sector = get_crm_sector(crm_record.business_area)
    if sector is None or (
        len(allowed_sectors) > 0 and sector not in allowed_sectors
    ):
        return False

    # Case #5: Division is not in list of allowed Division values.
    division = get_crm_division(crm_record.business_area)
    if len(allowed_divisions) > 0 and (
        division is None or division not in allowed_divisions
    ):
        return False

    return True


def run_crm_ingest(
    allowed_sectors,
    allowed_divisions,
    start_date_str,
    force_start_date=False,
):
    """ Runs CRM ingest within a date range according to user-specified parameters.
        This function can be called by the run() function of this file or by the
        Django command defined in filtered_crm_ingest.py with command-line params.

        Accepts:
        * allowed_sectors: list of Sector names
        * allowed_divisions: list of Division names
        * start_date_str: String of default initial date of form YYYY-MM-DD
        * force_start_date: Boolean determining whether to force ingest to start
            from start_date_str instead of last ingest date

        Returns:
        * N/A
    """

    # Set inital value for ingest fail flag
    ingest_failed = False

    # Get the start_date and end_date for the
    # CRM created date range query
    if start_date_str == "":
        start_date_str = CRM_START_DATE
    start_date, end_date = get_next_ingest_date_range(
        start_date_str, force_start_date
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

        # Get allowed sectors/divisions.
        # Either command-line args must specify both, or .env variables must
        # specify both.
        if len(allowed_sectors) == 0 and len(allowed_divisions) == 0:
            allowed_sectors, allowed_divisions = get_allowed_org_lists()
        LOGGER.info("Filtering for sectors: %s", allowed_sectors)
        LOGGER.info("Filtering for divisions: %s", allowed_divisions)

        for crm_id in unique_crm_ids:

            # Get the most recent CRM record for the crm_id being evaluated
            crm_record = crm_records_in_range.filter(
                opportunity_id=crm_id
            ).first()
            if crm_record_should_be_ingested(
                crm_record,
                allowed_sectors,
                allowed_divisions,
            ):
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
                    division=get_crm_division(crm_record.business_area),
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
                        except (IndexError, TypeError, Exception):
                            LOGGER.error(
                                "Failed to send email for project:%s",
                                project.proj_description,
                            )

        except (IntegrityError, DatabaseError, Exception) as exc:
            LOGGER.error("CRM Ingest failed due to the following error: %s", exc)
            ingest_failed = True
            error_message = f"{error_message} Error: {exc}"

    except (ValueError, Exception) as exc:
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

def run(*args):
    """ This script is responsible for ingesting CRM records
        into Tiering. This script can be run manually with this command:

        docker-compose exec api python manage.py tiering.cron.CRMIngest

        Add "--script-args [space-separated options]" at end of command (without
        quotes) to have effects from the following (optional) options:
        * manual_ingest - allow script to run when RUN_CRM_INGEST is False
        * force_start_date - force ingest to begin from CRM_START_DATE

        Environment variables this script needs in .env:
        * RUN_CRM_INGEST (boolean): enables nightly crm ingest if True
        * CRM_START_DATE (string of format YYYY-MM-DD): initial date from which
            fetch crm records
        * CRM_SECTORS (string of format: ["sector1", "sector2", ...]): sectors
            from which to fetch crm records. If list is empty, fetch from all sectors.
            (Should not be empty if CRM_DIVISIONS is not empty.)
        * CRM_DIVISIONS (string of format: ["division1", "division2", ...]): divisions
            from which to fetch crm records. If list is empty, fetch from all
            divisions.
    """
    if RUN_CRM_INGEST or "manual_ingest" in args:
        LOGGER.info("Running CRM Ingest Script")
        force_start = "force_start_date" in args
        run_crm_ingest(
            allowed_sectors=[],
            allowed_divisions=[],
            start_date_str="",
            force_start_date=force_start,
        )
    else:
        LOGGER.info(
            "Not running CRMIngest. To run manually, use --script-args manual_ingest"
        )
