import os

from django.db import transaction
from django.db.models import Q

import pandas as pd

from score_calculator.models.ProjectTable import (
    ProjectTable,
    PROJECT_TYPE_PROPOSAL,
    LOGGER,
)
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

LOWEST_STRATEGIC_IMPORTANCE = "1 - Very Low"


def update_stragic_importance_from_excel_file(excel_file_path):
    """ Updates the strategic importance, when applicable,
        of Tiering projects with the information given in the
        excel file specified in the path.

        Accepts:
        * excel_file_path: Path of the excel file used for
                           updating the strategic importance
                           of matching ProjectTbale instances.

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
        # Read the data from the excel file
        # only importing the Columns we need.
        excel_data_df = pd.read_excel(
            excel_file_path, usecols=["Sector", "Opportunity Name", "Priority Level"]
        )

        # Tranform the excel data to list of records
        records = excel_data_df.to_dict(orient="records")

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
        for record in records:

            # Get metadata from the record
            project_name = record["Opportunity Name"]
            project_sector = record["Sector"]
            strategic_importance = PRIORITY_MAP[record["Priority Level"]]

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

            if not matching_instances:
                LOGGER.info(
                    """
                    Matching instances were not found with
                    the Sector: %s and containing: %s in their
                    names.""",
                    project_sector,
                    project_name,
                )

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


def run():
    """ This script is used for manually triggering the ingest
        of strategic importance values for existing Proposals
        utilizing the file located in the IMPORT_EXCEL_FILE_PATH.
    """
    update_stragic_importance_from_excel_file(IMPORT_EXCEL_FILE_PATH)
