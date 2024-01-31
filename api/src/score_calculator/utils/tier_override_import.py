import os
import logging

from django.db import transaction, IntegrityError, DatabaseError

import pandas as pd

from score_calculator.models.ProjectTable import ProjectTable

from tiering.settings import BASE_DIR

TIER_OVERRIDE_IMPORT_FILE_PATH = os.path.join(
    BASE_DIR, "score_calculator/cron/resources/Tier Override Import.xlsx"
)

VALID_OVERRIDE_TIERS = [1, 2, 3, 4]

# Required Tier Override Import columns.
REQUIRED_TIER_OVERRIDE_IMPORT_COLUMNS = [
    "PA Number",
    "Proposed Tier",
    "Proposed Tier Justification",
]


LOGGER = logging.getLogger(__name__)


def validate_tier_override_excel_file(excel_file_path):
    """
    Determines if formatting of Tier Override Import file
    matches expected format.

    Accepts:
    * excel_file_path: Path of the Excel file

    Returns:
    * True if Excel file has required columns and no
    blank entries, False otherwise.
    * String describing formatting issue (if any).

    """

    # Check if file path is valid.
    if not os.path.isfile(excel_file_path):
        return False, f"Invalid file path: {excel_file_path}"

    # Check if file is Excel.
    file_ext = os.path.splitext(excel_file_path)[1]
    if file_ext not in (".xlsx", ".xls", ".xlsm"):
        return False, f"Invalid file extension: {file_ext}"

    excel_data_df = pd.read_excel(excel_file_path)

    # Check if required columns are present.
    for col in REQUIRED_TIER_OVERRIDE_IMPORT_COLUMNS:
        if col not in excel_data_df.columns:
            return False, f"Missing column {col}"

    # Errors past this point are content-based errors.
    err_msg = ""

    # Check if null values are present in required columns.
    # Checking only required columns, get number of nulls per column,
    # then get sum of all columns' null counts.
    num_blanks = int(
        excel_data_df[REQUIRED_TIER_OVERRIDE_IMPORT_COLUMNS].isnull().sum().sum()
    )
    if num_blanks > 0:
        err_msg = f"{num_blanks} blanks in required columns"

    # Check for duplicate PA Numbers.
    if err_msg == "":
        excel_data_dedup_df = excel_data_df[REQUIRED_TIER_OVERRIDE_IMPORT_COLUMNS[:-2]]
        excel_data_dedup_df = excel_data_dedup_df.drop_duplicates()
        if len(excel_data_dedup_df) != len(excel_data_df):
            err_msg = "Excel file has duplicate PA Numbers."

    # Validate values in Proposed Tier column.
    if err_msg == "":
        valid_override_tiers = set(VALID_OVERRIDE_TIERS)
        observed_override_tiers = list(excel_data_df["Proposed Tier"].unique())
        val_diff = set(observed_override_tiers).difference(valid_override_tiers)
        if len(val_diff) > 0:
            err_msg = f"Invalid values for Proposed Tier column present: {val_diff}."

    valid_status = err_msg == ""
    return valid_status, err_msg


# pylint: disable=too-many-branches
def populate_from_tier_override_import(excel_file_path, delete_file):
    """
    Set the proposed_tier and proposed_tier_justification fields
    of projects on Excel file to the specified values.

    Accepts:
    * excel_file_path: Path of the excel file used for updating the
                       proposed tier and proposed tier justification
                       of the matching ProjectTable instances.

    Returns:
    * None
    """

    population_failed = False

    # Ensure Excel file meets format expectations.
    LOGGER.info("Tier Override Import - Populating from file: %s", excel_file_path)
    check, error_message = validate_tier_override_excel_file(excel_file_path)
    LOGGER.info("File validation status: %s", str(check))
    if not check:
        LOGGER.info("\t%s", error_message)
        population_failed = True

    if not population_failed:
        # Read contents.
        try:
            excel_data_df = pd.read_excel(
                excel_file_path, usecols=REQUIRED_TIER_OVERRIDE_IMPORT_COLUMNS
            )
        except Exception as exc:
            LOGGER.error("Error reading Tier Override Import Excel file: %s", exc)

        if delete_file:
            os.remove(excel_file_path)

        # Tranform the Excel data to list of records.
        tier_override_import_records = excel_data_df.to_dict(orient="records")

        for record in tier_override_import_records:
            try:
                # Using atomic block to ensure every db operation is completed safely.
                with transaction.atomic():
                    # Get project with PA Number specified for that record and
                    # update the proposed_tier and proposed_tier_justification fields.
                    project = ProjectTable.objects.get(
                        pa_number=record["PA Number"], project_type="Pgm"
                    )
                    project.proposed_tier = record["Proposed Tier"]
                    project.proposed_tier_justification = record[
                        "Proposed Tier Justification"
                    ]

                    # Replace Final Tier with Proposed Tier only if it's next
                    # in priority. Final Tier Priority = Override Tier > Proposed Tier
                    # > User Tier (calculated_tier) > Calculated Tier (auto_tier)
                    if not project.override_tier:
                        project.final_tier = record["Proposed Tier"]

                    # Save project with new values.
                    project.save()

            except (IntegrityError, DatabaseError, Exception) as exc:
                LOGGER.error("Tier Override Import failed - error: %s", exc)
