from collections import defaultdict
from datetime import datetime, timedelta
import json
import logging
import pandas as pd
from xlsxwriter.utility import xl_rowcol_to_cell

from score_calculator.utils.notification import send_email

from tiering.settings import DEV_ENGINEERS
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
    get_crm_mappings_for_export,
)

LOGGER = logging.getLogger(__name__)
TWO_PARAMETERS = 2
TMP_FILE_NAME = "/tmp/crm_tiering_mapping_with_unmapped_values.xlsx"


def append_unmapped_value(value_to_append, crm_field, unmapped_crm_values):
    """
    Adds unmapped CRM value to dictionary if does not already exist.

    Parameters:
    * value_to_append: Unmapped CRM value (e.g. crm_record.contract_type)
    * crm_field: String of CRM Field (e.g. "Contract Type")
    * unmapped_crm_values: Current dictionary of unmapped CRM values

    Returns:
    * Updated dictionary of unmapped CRM values
    """

    if value_to_append not in unmapped_crm_values[crm_field]:
        unmapped_crm_values[crm_field].append(value_to_append)

    return unmapped_crm_values


def get_unmapped_values(unmapped_crm_values, crm_ids_unmapped_values, crm_records):
    """
    Looks at each CRM record and finds any CRM values we are not mapping

    Parameters:
    * unmapped_crm_values: Dictionary of unmapped CRM values
    * crm_ids_unmapped_values: Dictionary of CRM IDs and their unmapped CRM values
    * crm_records: List of CRM records to search through

    Returns:
    * Dictionary of unmapped CRM values
    * Dictionary of CRM IDs and their corresponding unmapped CRM values
    """
    for crm_record in crm_records:
        mapped_contract_type = get_crm_contract_type(crm_record.contract_type)
        mapped_business_arrange = get_crm_business_arrangement(
            crm_record.business_arrange
        )
        mapped_competition_type = get_crm_competition_type(crm_record.competition_type)
        mapped_opportunity_type = get_crm_opportunity_type(crm_record.opportunity_type)
        mapped_segment = get_crm_segment(crm_record.business_area)
        mapped_sector = get_crm_sector(crm_record.business_area)

        # Check unmapped values for Contract Type
        if (
            crm_record.contract_type
            and (crm_record.contract_type not in IGNORED_CONTRACT_TYPES)
            and (mapped_contract_type is None)
        ):
            crm_ids_unmapped_values[crm_record.opportunity_id].append(
                f"Contract Type: {crm_record.contract_type}"
            )
            unmapped_crm_values = append_unmapped_value(
                crm_record.contract_type, "Contract Type", unmapped_crm_values
            )

        # Check unmapped values for Business Arrangment
        if crm_record.business_arrange and (mapped_business_arrange is None):
            crm_ids_unmapped_values[crm_record.opportunity_id].append(
                f"Business Arrange: {crm_record.business_arrange}"
            )
            unmapped_crm_values = append_unmapped_value(
                crm_record.business_arrange, "Business Arrangement", unmapped_crm_values
            )

        # Check unmapped values for Competition Type
        if crm_record.competition_type and (mapped_competition_type is None):
            crm_ids_unmapped_values[crm_record.opportunity_id].append(
                f"Competition Type: {crm_record.competition_type}"
            )
            unmapped_crm_values = append_unmapped_value(
                crm_record.competition_type, "Sole Source", unmapped_crm_values
            )

        # Check unmapped values for Award Type
        if crm_record.opportunity_type and (mapped_opportunity_type is None):
            crm_ids_unmapped_values[crm_record.opportunity_id].append(
                f"Opportunity Type: {crm_record.opportunity_type}"
            )
            unmapped_crm_values = append_unmapped_value(
                crm_record.opportunity_type, "Award Type", unmapped_crm_values
            )

        # Check unmapped values for Business Area (Segment and Sector)
        if crm_record.business_area:
            segment = crm_record.business_area
            sector = crm_record.business_area
            business_area_split = crm_record.business_area.split("/")
            if len(business_area_split) >= 2:
                segment = business_area_split[0]
                sector = business_area_split[1]

            # Check unmapped Segment
            if not mapped_segment:
                crm_ids_unmapped_values[crm_record.opportunity_id].append(
                    f"Segment: {segment}"
                )
                unmapped_crm_values = append_unmapped_value(
                    segment, "Segment", unmapped_crm_values
                )

            # Check unmapped Sector
            if not mapped_sector:
                crm_ids_unmapped_values[crm_record.opportunity_id].append(
                    f"Sector: {sector}"
                )
                unmapped_crm_values = append_unmapped_value(
                    sector, "Sector", unmapped_crm_values
                )

            if crm_ids_unmapped_values[crm_record.opportunity_id]:
                crm_ids_unmapped_values[crm_record.opportunity_id].append(
                    f"BD Manager: {crm_record.owner_name}"
                )

    return unmapped_crm_values, crm_ids_unmapped_values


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

    # pylint: disable=abstract-class-instantiated
    writer = pd.ExcelWriter(
        TMP_FILE_NAME,
        engine="xlsxwriter",
        engine_kwargs={"options": {"remove_timezone": True}},
    )
    workbook = writer.book

    # Get all current CRM mappings from table
    ret = get_crm_mappings_for_export()
    crm_mappings = ret["crm_mappings"]

    # Create initial dataframe of all CRM Mappings and rename columns
    crm_mappings_df = pd.DataFrame(crm_mappings)[
        ["crm_field", "crm_value", "tiering_ui_value"]
    ].rename(
        {
            "crm_field": "CRM Field",
            "crm_value": "CRM Value",
            "tiering_ui_value": "Tiering UI Value",
        },
        axis=1,
    )

    crm_fields = sorted(crm_mappings_df["CRM Field"].unique())

    # Set up highlighting formatting
    highlighted = workbook.add_format({"bold": True})
    highlighted.set_pattern(1)  # solid fill
    highlighted.set_border(1)
    highlighted.set_bg_color("yellow")

    for crm_field in crm_fields:
        # Create dataframe of all current CRM Mappings for this sheet (CRM Field)
        field_df = crm_mappings_df[["CRM Value", "Tiering UI Value"]].loc[
            crm_mappings_df["CRM Field"] == crm_field
        ]

        # Write this sheet's contents to new excel file
        if unmapped_crm_values[crm_field]:
            num_unmapped = len(unmapped_crm_values[crm_field])
            # Create temp dictionary with unmapped values for this sheet
            temp_dictionary = {
                "CRM Value": unmapped_crm_values[crm_field],
                "Tiering UI Value": [""] * num_unmapped,
            }
            temp_df = pd.DataFrame(temp_dictionary)

            # Concatenate temp dataframe with original dataframe so
            # unmapped values are at the top of the sheet
            field_df = pd.concat([temp_df, field_df])
            field_df.to_excel(writer, sheet_name=crm_field, index=False)
        else:
            field_df.to_excel(writer, sheet_name=crm_field, index=False)

        worksheet = writer.sheets[crm_field]

        # Re-write and highlight each unmapped CRM value to the top of current sheet
        if crm_field in unmapped_crm_values.keys():
            row_to_add = 1
            for value in unmapped_crm_values[crm_field]:
                cell = xl_rowcol_to_cell(row_to_add, 0)
                worksheet.write(cell, value, highlighted)
                row_to_add += 1

        worksheet = autofit_columns(field_df, worksheet, workbook)

    writer.close()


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

    # pylint: disable=too-many-nested-blocks
    try:

        # Will store CRM values that are not mapped
        unmapped_crm_values = defaultdict(list)
        # Will store CRM IDs and any corresponding unmapped CRM values
        crm_ids_unmapped_values = defaultdict(list)

        # Get the start_date and end_date for the CRM date range query
        start_date, end_date = get_date_range(args)

        LOGGER.info("Date range for ingest: %s to %s", start_date, end_date)

        # Will store most recent crm records
        crm_records = get_crm_records_in_range(start_date, end_date)

        if crm_records:
            LOGGER.info("CRM records in range: %s", len(crm_records))

            unmapped_crm_values, crm_ids_unmapped_values = get_unmapped_values(
                unmapped_crm_values, crm_ids_unmapped_values, crm_records
            )

            # If there are unmapped CRM values, then send an email to the development
            # team.
            if unmapped_crm_values:
                try:
                    LOGGER.info("Unmapped CRM values: %s", unmapped_crm_values)
                    email_list = json.loads(DEV_ENGINEERS)

                    # Construct the message details to notify of new CRM mappings
                    email_info = ""
                    for key in unmapped_crm_values:
                        email_info = f"{email_info}\n{key}: {unmapped_crm_values[key]}"

                    email_info = f"{email_info}\n\nCRM IDs with their unmapped values:"

                    for key in crm_ids_unmapped_values:
                        if crm_ids_unmapped_values[key]:
                            email_info = (
                                f"{email_info}\n{key}: {crm_ids_unmapped_values[key]}"
                            )

                    # Copy current mappings excel to a temp excel file and add
                    # unmapped values
                    create_excel_with_unmapped_values(unmapped_crm_values)

                    send_email(
                        project=None,
                        use_case="unmapped_crm_values",
                        TO=email_list,
                        message_details=email_info,
                        force_send_email=False,
                        files=[TMP_FILE_NAME],
                    )
                except (IndexError, TypeError, Exception) as exc:
                    LOGGER.error(
                        """
                        The following error: %s, ocurred when trying to send
                        notification email to dev engineers and stakeholder(s).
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
