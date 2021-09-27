from datetime import datetime, timedelta
import json

from score_calculator.models.ProjectTable import LOGGER
from score_calculator.utils.notification import send_email

from tiering.settings import DEV_ENGINEERS
from tiering.utils.crm_utils import (
    IGNORED_CONTRACT_TYPES,
    get_crm_opportunity_type,
    get_crm_business_arrangement,
    get_crm_competition_type,
    get_crm_contract_type,
    get_crm_records_in_range,
)

TWO_PARAMETERS = 2

def append_value(value_to_append, unmapped_crm_values):
    """
    Determines if a new CRM value is already in the list of
    unmapped values, then adds it to the list.

    Parameters:
    * value_to_append: New CRM value to be added
    * unmapped_crm_values: List of currently unmapped CRM values

    Returns:
    * Updated list of unmapped CRM values
    """
    if value_to_append not in unmapped_crm_values:
        unmapped_crm_values.append(value_to_append)

    return unmapped_crm_values

def get_date_range(args):
    """
    Determines date range to collect CRM records.

    Parameters:
    * args: Input values from --script-args

    Returns:
    * Start and end dates for the range to collect CRM records
    """
    start_date = (datetime.today() - timedelta(days=1)).strftime('%Y-%m-%d')
    end_date = datetime.today().strftime('%Y-%m-%d')

    # Due to the way --script-args works, there is no way to ensure arguments
    # are entered in any order, so we assume the first arg is the start_date,
    # and the second arg is the end_date
    if args:
        if len(args) <= TWO_PARAMETERS:
            start_date = args[0]

        if len(args) == TWO_PARAMETERS:
            end_date = args[1]

    return (start_date, end_date)

def run(*args):
    """
    Determines if any new CRM values have been added to the fields we have
    mappings for. Sends an email to stakeholder(s) and developers if new
    values have been discovered so that they can be properly mapped.

    docker-compose exec api python manage.py runscript
    tiering.cron.detect_unmapped_crm_values

    Add "--script-args start_date end_date" at end of command (without quotes)
    to specify the timeframe of CRM records to be checked.
    start_date and end_date have the format year-month-day, e.g. 2021-09-23

    docker-compose exec api python manage.py runscript
    tiering.cron.detect_unmapped_crm_values --script-args 2021-09-23 2021-09-24

    Parameters:
    * Optional - start_date: Specifies start date to begin searhing CRM records
      (Default: day before current day)
    * Optional - end_date: Specifies end date to finish searching CRM records
      (Default: current day)

    Returns:
    * N/A
    """

    # Will store CRM values that are not mapped
    unmapped_crm_values = []

    try:

        # Get the start_date and end_date for the CRM date range query
        start_date, end_date = get_date_range(args)

        LOGGER.info(
            "Date range for ingest: %s to %s", start_date, end_date
        )

        # Will store most recent crm records
        crm_records = get_crm_records_in_range(start_date, end_date)

        LOGGER.info("CRM records in range: %s", len(crm_records))

        # Determine if any new values have been added to CRM fields that we map to
        for crm_record in crm_records:
            mapped_contract_type = get_crm_contract_type(crm_record.contract_type)
            mapped_business_arrange = get_crm_business_arrangement(
                crm_record.business_arrange
            )
            mapped_competition_type = get_crm_competition_type(
                crm_record.competition_type
            )
            mapped_opportunity_type = get_crm_opportunity_type(
                crm_record.opportunity_type
            )

            if (crm_record.contract_type
                and crm_record.contract_type not in IGNORED_CONTRACT_TYPES
                and mapped_contract_type is None
            ):
                value_to_append = (
                    f"ELOGIC_CONTRACT_TYPE_NAME: {crm_record.contract_type}"
                )
                append_value(value_to_append, unmapped_crm_values)

            if crm_record.business_arrange and mapped_business_arrange is None:
                value_to_append = (
                    f"ELOGIC_BUSINESS_ARRANGE_NAME: {crm_record.business_arrange}"
                )
                append_value(value_to_append, unmapped_crm_values)

            if crm_record.competition_type and mapped_competition_type is None:
                value_to_append = (
                    f"ELOGIC_COMPETITION_TYPE_NAME: {crm_record.competition_type}"
                )
                append_value(value_to_append, unmapped_crm_values)

            if crm_record.opportunity_type and mapped_opportunity_type is None:
                value_to_append = (
                    f"ELOGIC_AWARD_TYPE_NAME: {crm_record.opportunity_type}"
                )
                append_value(value_to_append, unmapped_crm_values)

        # If there are unmapped CRM values, then send an email to the development team
        if unmapped_crm_values:
            try:
                LOGGER.info("Unmapped CRM values: %s", unmapped_crm_values)
                email_list = json.loads(DEV_ENGINEERS)

                # Construct the message details to notify of new CRM mappings
                email_details = ""
                for u_value in unmapped_crm_values:
                    email_details = f"{email_details}\n{u_value}"

                send_email(
                    project=None,
                    use_case="unmapped_crm_values",
                    TO=email_list,
                    message_details=email_details,
                    force_send_email=False
                )
            except (IndexError, TypeError, Exception) as exc:
                LOGGER.error(
                    """
                    The following error: %s, ocurred when trying to send notification
                    email to dev engineers and stakeholder(s).
                    """,
                    exc,
                )
        else:
            LOGGER.info("No new unmapped CRM values")

    except (ValueError, Exception) as exc:
        LOGGER.error(
            """
            The following error: %s, ocurred when determining new CRM values.
            """,
            exc,
        )
