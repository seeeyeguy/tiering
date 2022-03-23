from collections import defaultdict
from datetime import datetime, timedelta
import json
import pandas as pd
from xlsxwriter.utility import xl_rowcol_to_cell

from score_calculator.models.ProjectTable import LOGGER
from score_calculator.utils.notification import send_email

from tiering.settings import DEV_ENGINEERS
from tiering.scripts.load_crm_tiering_mappings import CRM_TIERING_MAPPING_EXCEL
from tiering.utils.excel_utils import autofit_columns
from tiering.utils.crm_utils import (
    IGNORED_CONTRACT_TYPES,
    get_crm_opportunity_type,
    get_crm_business_arrangement,
    get_crm_competition_type,
    get_crm_contract_type,
    get_crm_records_in_range,
    get_crm_segment,
    get_crm_sector,
    get_crm_division,
)

TWO_PARAMETERS = 2
TMP_FILE_NAME = "/tmp/crm_tiering_mapping_with_unmapped_values.xlsx"


def get_unmapped_values(unmapped_crm_values, crm_records):
    """
    Looks at each CRM record and finds any CRM values we are not mapping

    Parameters:
    * unmapped_crm_values: Dictionary of unmapped CRM values
    * crm_records: List of CRM records to search through

    Returns:
    * Updated list of unmapped CRM values
    """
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
        segment = get_crm_segment(crm_record.business_area)
        mapped_sector = get_crm_sector(crm_record.business_area)
        mapped_division = get_crm_division(crm_record.business_area)

        if (
            crm_record.contract_type
            and (crm_record.contract_type not in IGNORED_CONTRACT_TYPES)
            and (mapped_contract_type is None)
            and (crm_record.contract_type not in unmapped_crm_values["Contract Type"])
        ):
            unmapped_crm_values["Contract Type"].append(crm_record.contract_type)

        if (
            crm_record.business_arrange
            and (mapped_business_arrange is None)
            and (
                crm_record.business_arrange not in
                unmapped_crm_values["Business Arrangement"]
            )
        ):
            unmapped_crm_values["Business Arrangement"].append(
                crm_record.business_arrange
            )

        if (
            crm_record.competition_type
            and (mapped_competition_type is None)
            and (crm_record.competition_type not in unmapped_crm_values["Sole Source"])
        ):
            unmapped_crm_values["Sole Source"].append(crm_record.competition_type)

        if (
            crm_record.opportunity_type
            and (mapped_opportunity_type is None)
            and (crm_record.opportunity_type not in unmapped_crm_values["Award Type"])
        ):
            unmapped_crm_values["Award Type"].append(crm_record.opportunity_type)

        if crm_record.business_area:
            if (
                segment != "SAS" and
                (crm_record.business_area not in unmapped_crm_values["Segment"])
            ):
                unmapped_crm_values["Segment"].append(crm_record.business_area)

            if (
                not mapped_sector and
                (crm_record.business_area not in unmapped_crm_values["Sector"])
            ):
                business_area_split = crm_record.business_area.split("/")
                sector = business_area_split[1]
                unmapped_crm_values["Sector"].append(sector)

            if (
                not mapped_division and
                (crm_record.business_area not in unmapped_crm_values["Division"])
            ):
                unmapped_crm_values["Division"].append(crm_record.business_area)

    return unmapped_crm_values


def get_date_range(args):
    """
    Determines date range to collect CRM records.

    Parameters:
    * args: Input values from --script-args

    Returns:
    * Start and end dates for the range to collect CRM records
    """
    start_date = (datetime.today() - timedelta(days=7)).strftime("%Y-%m-%d")
    end_date = datetime.today().strftime("%Y-%m-%d")

    # Due to the way --script-args works, there is no way to ensure arguments
    # are entered in any order, so we assume the first arg is the start_date,
    # and the second arg is the end_date
    if args:
        if len(args) <= TWO_PARAMETERS:
            start_date = args[0]

        if len(args) == TWO_PARAMETERS:
            end_date = args[1]

    return (start_date, end_date)


def create_excel_with_unmapped_values(unmapped_crm_values):
    """
    Copies current CRM mapping excel file and adds unmapped CRM values to the top
    of their respective sheets in a new excel file to be sent as an attachment.

    Parameters:
    * unmapped_crm_values: Dictionary of unmapped CRM values

    Returns:
    * N/A
    """
    writer = pd.ExcelWriter(
        TMP_FILE_NAME,
        engine="xlsxwriter",
        options={"remove_timezone": True},
    )
    workbook = writer.book

    # Read current CRM mappings excel and get sheet names
    excel_file = pd.ExcelFile(CRM_TIERING_MAPPING_EXCEL)
    excel_sheets = excel_file.sheet_names

    # Set up highlighting formatting
    highlighted = workbook.add_format({"bold": True})
    highlighted.set_pattern(1)  # solid fill
    highlighted.set_border(1)
    highlighted.set_bg_color("yellow")

    for sheet in excel_sheets:
        # Copy current sheet from original mappings excel to a dataframe
        mappings_df = excel_file.parse(sheet)

        # Write the copied sheet's contents to new excel file
        if unmapped_crm_values[sheet]:
            num_unmapped = len(unmapped_crm_values[sheet])
            # Create empty dataframe with rows equal to number of unmapped
            # values for this sheet
            empty_df = pd.DataFrame(
                index=range(num_unmapped),
                columns=mappings_df.columns
            )
            # Concatenate empty dataframe with original dataframe so
            # unmapped values can be written to the top of the sheet
            mappings_df = pd.concat([empty_df, mappings_df])
            mappings_df.to_excel(writer, sheet_name=sheet, index=False)
        else:
            mappings_df.to_excel(writer, sheet_name=sheet, index=False)

        worksheet = writer.sheets[sheet]

        # Add each unmapped CRM value to the top of current sheet
        if sheet in unmapped_crm_values.keys():
            row_to_add = 1
            for value in unmapped_crm_values[sheet]:
                cell = xl_rowcol_to_cell(row_to_add, 0)
                worksheet.write(cell, value, highlighted)
                row_to_add += 1

        worksheet = autofit_columns(mappings_df, worksheet, workbook)

    writer.save()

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
      (Default: week before current day)
    * Optional - end_date: Specifies end date to finish searching CRM records
      (Default: current day)

    Returns:
    * N/A
    """

    try:

        # Will store CRM values that are not mapped
        unmapped_crm_values = defaultdict(list)

        # Get the start_date and end_date for the CRM date range query
        start_date, end_date = get_date_range(args)

        LOGGER.info("Date range for ingest: %s to %s", start_date, end_date)

        # Will store most recent crm records
        crm_records = get_crm_records_in_range(start_date, end_date)

        LOGGER.info("CRM records in range: %s", len(crm_records))

        unmapped_crm_values = get_unmapped_values(unmapped_crm_values, crm_records)

        # If there are unmapped CRM values, then send an email to the development team
        if unmapped_crm_values:
            try:
                LOGGER.info("Unmapped CRM values: %s", unmapped_crm_values)
                email_list = json.loads(DEV_ENGINEERS)

                # Construct the message details to notify of new CRM mappings
                email_info = ""
                for key in unmapped_crm_values:
                    email_info = f"{email_info}\n{key}: {unmapped_crm_values[key]}"

                # Copy current mappings excel to a temp excel file and add
                # unmapped values
                create_excel_with_unmapped_values(unmapped_crm_values)

                send_email(
                    project=None,
                    use_case="unmapped_crm_values",
                    TO=email_list,
                    message_details=email_info,
                    force_send_email=False,
                    files=[TMP_FILE_NAME]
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
