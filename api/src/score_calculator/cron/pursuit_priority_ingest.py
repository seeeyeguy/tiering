import os
from datetime import datetime

from django.db import transaction, IntegrityError, DatabaseError
from django.db.models import Q

import pandas as pd

from score_calculator.models.ProjectTable import (
    ProjectTable,
    PROJECT_TYPE_PROPOSAL,
    LOGGER,
)
from score_calculator.models.PursuitPrioritiesHelper import (
    PursuitPrioritiesHelper as PPH,
)
from score_calculator.utils.notification import send_email
from tiering.settings import BASE_DIR


IMPORT_EXCEL_FILE_PATH = os.path.join(
    BASE_DIR, "score_calculator/cron/resources/Pursuit Priority.xlsx"
)

PRIORITY_MAP = {
    "Segment Priority": "9 - High",
    "Sector Priority": "5 - Medium",
    "Division Priority": "3 - Low",
    "Other": "1 - Very Low",
}

STRATEGIC_IMPORTANCE_SCORE_MAP = {
    "9 - High": 4,
    "5 - Medium": 3,
    "3 - Low": 2,
    "1 - Very Low": 1,
}

REQUIRED_INPUT_COLUMNS = [
    "Sector",
    "Opportunity Name",
    "Priority Level"
]

LOWEST_STRATEGIC_IMPORTANCE = "1 - Very Low"

SEND_SUCCESS_EMAIL = False


def populate_pursuit_priorities_from_excel_file(
    excel_file_path,
    email_list,
    delete_file=False,
):
    """ Populates the tiering_strategic_importance_helper table
        with contents from an Excel file with opportunity priorities.

        Accepts:
        * excel_file_path: Path of the excel file used for
                           updating the strategic importance
                           of matching ProjectTable instances.
        * email_list: List of email addresses to send error notifications

        Returns:
        * None
    """

    population_failed = False

    # Ensure Excel file meets format expectations.
    LOGGER.info("Populating from file: %s", excel_file_path)
    check, error_message = validate_strategic_importance_excel_file(excel_file_path)
    LOGGER.info("File validation status: %s", str(check))
    if not check:
        LOGGER.info("\t%s", error_message)
        population_failed = True

    if not population_failed:
        # Read the data from the excel file
        # only importing the Columns we need.
        excel_data_df = pd.read_excel(
            excel_file_path, usecols=REQUIRED_INPUT_COLUMNS
        )
        if delete_file:
            os.remove(excel_file_path)

        # Tranform the excel data to list of records
        priority_records = excel_data_df.to_dict(orient="records")

        # Update preexisting records or create new ones
        entries = []
        num_update = 0
        num_create = 0

        for record in priority_records:
            preexisting_record = PPH.objects.filter(
                sector=record["Sector"],
                opportunity_name=record["Opportunity Name"],
            ).first()
            if preexisting_record:
                if preexisting_record.priority_level != record["Priority Level"]:
                    preexisting_record.priority_level = record["Priority Level"]
                    entries.append(preexisting_record)
                    num_update += 1
            else:
                entries.append(
                    PPH(
                        sector=record["Sector"],
                        opportunity_name=record["Opportunity Name"],
                        priority_level=record["Priority Level"],
                        num_projects_updated=0,
                    )
                )
                num_create += 1

        try:
            LOGGER.info(
                "Updating %d rows and creating %d rows in Strategic Importance table",
                num_update,
                num_create,
            )

            # Using atomic block to ensure every db operation is completed safely
            now = datetime.now()
            timestamp = datetime.timestamp(now)
            with transaction.atomic():
                for entry in entries:
                    entry.save()
                    LOGGER.info("%s (%s)"
                        % (timestamp, str(email_list))
                    )
        except (IntegrityError, DatabaseError, Exception) as exc:
            LOGGER.error(
                "Populating Strategic Importance table failed - error: %s",
                exc,
            )
            population_failed = True
            error_message = f"{error_message} Error:{exc}"

    # Email user about population failure
    if population_failed and len(email_list) > 0:
        try:

            LOGGER.info("Strategic Importance ingest failed, e-mailing user.")
            send_email(
                None,
                use_case="priority_failure",
                TO=email_list,
                force_send_email=False,
                message_details=error_message,
            )

        except (IndexError, TypeError, Exception) as exc:

            LOGGER.error(
                """
                The following error occurred %s;
                while sending notification email to user.
                """,
                exc,
            )

    elif SEND_SUCCESS_EMAIL and len(email_list) > 0:
        try:

            LOGGER.info("Strategic Importance ingest succeeded, e-mailing user.")
            send_email(
                None,
                use_case="priority_failure",
                TO=email_list,
                force_send_email=False,
                message_details="SUCCESS!!!",
            )

        except (IndexError, TypeError, Exception) as exc:

            LOGGER.error(
                """
                The following error occurred %s;
                while sending notification email to user.
                """,
                exc,
            )


def update_stragic_importance_from_priorities():
    """ Updates the strategic importance, when applicable,
        of Tiering projects with the priorities in the
        Strategic Importance table.

        Accepts:
        * None

        Returns:
        * None
    """

    def strategic_importance_should_be_updated(
        current_strategic_importance, new_strategic_importance
    ):
        """ Determines if the current strategic importance should be
            updated.

            Accepts:
            * current_strategic_importance
            * new_strategic_importance

            Returns:
            * True if the new_strategic_importance should replace
            the value in the current_strategic_importance, False
            otherwise.
        """

        # If current_strategic_importance is not empty/null
        # then compare the scores
        if current_strategic_importance:
            current_score = STRATEGIC_IMPORTANCE_SCORE_MAP[current_strategic_importance]
            new_score = STRATEGIC_IMPORTANCE_SCORE_MAP[new_strategic_importance]

            return new_score > current_score

        # Else return True as the new_strategic_importance
        # should replace the current_strategic_importance
        return True

    try:

        # List that will hold the ids of the projects that
        # will be updated as well as the new strategic importance
        # that will replace the existing one.
        projects_to_update = []

        # List that will contain the ids of proposals that are
        # on the list. For the proposals that are not on this list and
        # don't currently have a Strategic Importance assigned, then
        # the script will set it to the lowest value: "1 - Very Low"
        proposals_in_file = []

        # Loop through the excel records
        for record in PPH.objects.all():

            # Get metadata from the record
            project_name = record.opportunity_name
            project_sector = record.sector
            strategic_importance = PRIORITY_MAP[record.priority_level]

            # Save number of projects updated for this project_name/project_sector
            num_proj_updated = 0

            LOGGER.info(
                """
                Querying existing projects with that contain the following name:%s,
                and have the following Sector:%s\n
                """,
                project_name,
                project_sector,
            )

            # Query the ProjectTable for matching instances
            matching_instances = ProjectTable.objects.filter(
                proj_description__icontains=project_name,
                project_type=PROJECT_TYPE_PROPOSAL,
                sector=project_sector,
            )

            # Loop through the matchn
            for instance in matching_instances:

                # instance id:
                instance_id = instance.id

                # Append instance_id to list of proposals in file.
                proposals_in_file.append(instance_id)

                if strategic_importance_should_be_updated(
                    instance.strategic_importance, strategic_importance
                ):
                    LOGGER.info(
                        "The following project should be updated:%s\n",
                        instance.proj_description,
                    )
                    projects_to_update.append(
                        {
                            "id": instance_id,
                            "strategic_importance": strategic_importance,
                        }
                    )
                    num_proj_updated += 1

            if not matching_instances:
                LOGGER.info(
                    """
                    Matching instances were not found with
                    the Sector: %s and containing: %s in their
                    names.""",
                    project_sector,
                    project_name,
                )
            else:
                record.num_projects_updated = num_proj_updated
                record.save()

        # Using transaction atomic to ensure updates are completed safely
        with transaction.atomic():

            # First update all the projects that require an update
            for project in projects_to_update:
                ProjectTable.objects.filter(id=project["id"]).update(
                    strategic_importance=project["strategic_importance"]
                )

            # Second extract all other projects(Proposals) that are not on the
            # proposals_in_file list and currently don't have a Strategic
            # Importance assigned, and if any are found update them
            # with lowest Strategic Importance value.
            proposals_without_strategic_importance = ProjectTable.objects.filter(
                ~Q(id__in=proposals_in_file),
                Q(strategic_importance__isnull=True) | Q(strategic_importance=""),
                project_type=PROJECT_TYPE_PROPOSAL,
            )

            # Verify that proposals without strategic importance were found
            # before updating them.
            if proposals_without_strategic_importance:

                LOGGER.info(
                    """
                    Found Proposals not in the excel list that
                    currently don't have a Strategic Importance
                    assigned. Setting that field to the lowest
                    value for a Strategic Importance.
                    """
                )

                proposals_without_strategic_importance.update(
                    strategic_importance=LOWEST_STRATEGIC_IMPORTANCE
                )

        LOGGER.info(
            "Updated the strategic importance of %s projects in Tiering",
            len(projects_to_update),
        )
    except Exception as exc:
        LOGGER.error(
            """
                The following error ocurred: %s,
                while updating the strategic importance
                of Tiering projecs.
            """,
            exc,
        )


def validate_strategic_importance_excel_file(excel_file_path):
    """ Determines if formatting of strategic importance file
        matches expected format. This is abstracted from the
        update code so that format verification can be performed
        immediately.

        Accepts:
        * excel_file_path: Path of the excel file used for
                            updating the strategic importance
                            of matching ProjectTable instances

        Returns:
        * True if excel file has required columns and no
        blank entries, False otherwise
        * String describing formatting issue (if any)
    """

    # Check if file path is valid
    if not os.path.isfile(excel_file_path):
        return False, f"Invalid file path: {excel_file_path}"

    # Check if file is Excel
    file_ext = os.path.splitext(excel_file_path)[1]
    if file_ext not in (".xlsx", ".xls", ".xlsm"):
        return False, f"Invalid file extension: {file_ext}"

    excel_data_df = pd.read_excel(excel_file_path)

    # Check if required columns are present within first sheet.
    for col in REQUIRED_INPUT_COLUMNS:
        if col not in excel_data_df.columns:
            return False, f"Missing column {col}"

    # Errors past this point are content-based errors
    err_msg = ""

    # Check if null values are present in required columns.
    # Checking only required columns, get number of nulls per column,
    # then get sum of all columns' null counts.
    num_blanks = int(
        excel_data_df[REQUIRED_INPUT_COLUMNS].isnull().sum().sum()
    )
    if num_blanks > 0:
        err_msg = f"{num_blanks} blanks in required columns"

    # Check for duplicate entries per Sector/Opportunity.
    if err_msg == "":
        excel_data_dedup_df = excel_data_df[REQUIRED_INPUT_COLUMNS[:-1]]
        excel_data_dedup_df = excel_data_dedup_df.drop_duplicates()
        if len(excel_data_dedup_df) != len(excel_data_df):
            err_msg = "Excel file has multiple priorities for Sector/Opportunity."

    # Validate values for priority level
    if err_msg == "":
        valid_priorities = set(PRIORITY_MAP.keys())
        observed_priorities = list(excel_data_df["Priority Level"].unique())
        val_diff = set(observed_priorities).difference(valid_priorities)
        if len(val_diff) > 0:
            err_msg = f"Invalid values for Priority Level present: {val_diff}."

    valid_status = (err_msg == "")
    return valid_status, err_msg


def run():
    """ This script is used for manually triggering the ingest
        of strategic importance values for existing Proposals
        utilizing the file located in the IMPORT_EXCEL_FILE_PATH.
    """
    populate_pursuit_priorities_from_excel_file(IMPORT_EXCEL_FILE_PATH, [], False)
    update_stragic_importance_from_priorities()
