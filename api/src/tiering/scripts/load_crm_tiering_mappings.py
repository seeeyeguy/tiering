import os
import logging
import pandas as pd

from score_calculator.utils.notification import send_email
from tiering.settings import BASE_DIR
from tiering.models.CRMTieringMapping import CRMTieringMapping
from tiering.utils.pmo_exception import PMOException

LOGGER = logging.getLogger(__name__)

CRM_TIERING_MAPPING_EXCEL = os.path.join(
    BASE_DIR, "tiering/scripts/resources/crm_tiering_mapping.xlsx"
)

REQUIRED_SHEETS = [
    "Award Type",
    "Business Arrangement",
    "Contract Type",
    "Division",
    "Sector",
    "Sole Source",
]

REQUIRED_INPUT_COLUMNS = [
    "CRM Value",
    "Tiering UI Value",
]

# from tiering.settings import DEV_ENGINEERS  # TODO: Remove
# import json  # TODO: Remove

"""
More documentation about the ingest of how CRM data affects data in Tiering
(frontend and backend) is described on the page linked here:

https://confluenceopen01.gs.myharris.net/display/DSA/Tiering+CRM+Data+Handling

The specific nature of CRM fields' connection to Tiering values (including mappings
ingested with this script) is described in the page linked below (link is split over
two lines):

https://confluenceopen01.gs.myharris.net/display/
    DSA/External+Data+Source+Mappings+for+Tiering+Application
"""


def validate_crm_tiering_mappings(filepath=CRM_TIERING_MAPPING_EXCEL):
    """
    Read contents of Excel with CRM-to-Tiering mapping values. Returns status
    and error message (if applicable) after checking these format issues:
        * All required Excel sheets are present
        * Each sheet has the required columns
        * None of the required columns have blank values

    Accepts:
        * filepath (str): filepath to location of user Excel file

    Returns:
        * format_status (bool): whether Excel file format is correct
        * format_errors (str): Error message(s) describing any detected
            format issues
    """

    format_status = True
    format_errors = ""

    try:
        excel_sheets = pd.ExcelFile(filepath).sheet_names
    except FileNotFoundError:
        return False, f"File not found: '{filepath}'"

    # Check required sheets
    check_sheets = list(set(REQUIRED_SHEETS).intersection(excel_sheets))
    missing_sheets = list(set(REQUIRED_SHEETS).difference(excel_sheets))
    if len(missing_sheets) > 1:
        err = f"CRM mapping Excel missing sheets: {missing_sheets}"
        LOGGER.error(err)
        format_errors += f"{err}\n\n"
    # for i in range(len(check_sheets)):
    #     if check_sheets[i] not in excel_sheets:
    #         err = f"CRM mapping Excel missing sheet '{check_sheets[i]}'"
    #         format_errors += f"{err}\n"
    #         LOGGER.error(err)
    #         del check_sheets[i]
    #         continue

    for sheet in check_sheets:
        LOGGER.info("Checking sheet %s", sheet)  # TODO: Remove

        # Read contents
        current_sheet = sheet
        try:
            mappings_pdf = pd.read_excel(
                filepath,
                sheet_name=current_sheet,
            )
        except Exception as exc:
            format_status = False
            err = f"Error reading CRM mapping Excel sheet '{current_sheet}'"
            format_errors += f"{err}\n\n"
            LOGGER.error(err)
            continue

        # Check if required columns present in sheet
        LOGGER.info("Checking required columns")  # TODO: Remove plz
        for col in REQUIRED_INPUT_COLUMNS:
            if col not in mappings_pdf.columns:
                format_status = False
                err = f"CRM mapping Excel sheet '{sheet}' missing '{col}' column"
                format_errors += f"{err}\n\n"
                LOGGER.error(err)

        # Check if null values are present in required columns.
        # Checking only required columns, get number of nulls per column,
        # then get sum of all columns' null counts.

        LOGGER.info("Check blanks")  # TODO: Plz remove
        check_cols = list(set(
            REQUIRED_INPUT_COLUMNS).intersection(set(mappings_pdf.columns)
        ))
        num_blanks = int(
            mappings_pdf[check_cols].isnull().sum().sum()
        )
        if num_blanks > 0:
            format_status = False
            err = f"""CRM mapping Excel, sheet '{sheet}',
                columns {check_cols} have {num_blanks} blank(s)"""
            format_errors += f"{err}\n\n"
            LOGGER.error(err)

    LOGGER.info("Status and error(s)")  # TODO: Remove
    LOGGER.info(format_status)  # TODO: Remove
    LOGGER.info(format_errors)  # TODO: Remove

    return format_status, format_errors


def send_failure_emails(email_list, msg_details):
    """
    Sends emails notification of failure of CRM mapping update.

    Accepts:
        * email_list (list(str)): Email addresses to send failure emails to
        * msg_details (str): Details to include in the email (i.e. cause of failure)

    Returns:
        * None
    """
    try:
        LOGGER.info("CRM mapping update failed, emailing users.")
        send_email(
            None,
            use_case="crm_mapping_failure",
            TO=email_list,
            force_send_email=True,  # TODO: Set to False or remove
            message_details=msg_details,
        )

    except (IndexError, TypeError, Exception) as exc:
        LOGGER.error(
            """
            The following error occurred %s;
            while sending notification email to user.
            """,
            exc,
        )
        raise PMOException(
            "Failed to send failure emails",
            status=500,
        )


def update_crm_mappings_from_excel(
    filepath=CRM_TIERING_MAPPING_EXCEL,
    email_list=[],
    delete_file=False,
):
    """ Read contents of Excel with CRM-to-Tiering mapping values. Populate
        the CRMTieringMapping table with its contents. This will run on
        Tiering initialization. Devs expected to check for errors from this
        script during redeployment.

    Accepts:
        * filepath (str): Filepath to user's Excel file with updated CRM mappings
        * email_list (list(str)): Email addresses to send failure emails to
        * delete_file (bool): Whether to delete user Excel file after processing
    """

    # TODO: Remove this block
    # email_list = json.loads(DEV_ENGINEERS)
    # LOGGER.info("Setting recipients manually for debugging: %s", email_list)

    # Validate the Excel file
    check, err_msg = validate_crm_tiering_mappings()
    if not check:
        LOGGER.error("Validation of CRM Mapping excel failed:\n%s", err_msg)
        send_failure_emails(email_list, err_msg)
        raise PMOException(err_msg, 404)

    try:
        entries = []
        num_loaded = 0
        num_created = 0

        for sheet in REQUIRED_SHEETS:
            # Read contents
            mappings_pdf = pd.read_excel(
                CRM_TIERING_MAPPING_EXCEL,
                sheet_name=sheet,
            )
            mappings = mappings_pdf.to_dict(orient="records")
            num_loaded += len(mappings)

            # Insert records into table
            for mapping in mappings:
                _, created = CRMTieringMapping.objects.get_or_create(
                    crm_field=sheet,
                    crm_value=mapping["CRM Value"],
                    tiering_ui_value=mapping["Tiering UI Value"],
                )
                if created:
                    num_created += 1

        LOGGER.info(
            "Loaded %s, Created %s CRM-to-Tiering mappings.",
            num_loaded,
            num_created,
        )

    except (KeyError, Exception) as exc:
        LOGGER.error("CRM Tiering Mapping Load FAILED: %s", exc)
        send_failure_emails(
            email_list,
            "CRM Tiering Mapping Load FAILED: %s" % exc,
        )
        raise PMOException(
            "CRM Tiering Mapping Load FAILED: %s" % exc,
            status=500,
        )


def run():
    LOGGER.info
    update_crm_mappings_from_excel()
