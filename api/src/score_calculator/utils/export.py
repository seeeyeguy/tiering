from datetime import datetime
import logging
from pytz import timezone

from django.forms.models import model_to_dict
import pandas as pd

from score_calculator.models.ProjectTable import ProjectTable
from tiering.utils.excel_utils import autofit_columns
from tiering.utils.external_model_helpers import add_external_project_fields

LOGGER = logging.getLogger(__name__)


def export_complete_project_table_plus_people():
    """ Generate data dump of Tiering table + Contract/Program/Finance Managers """

    FILE_NAME = "tiering_complete_export.xlsx"
    TMP_FILE_NAME = f"/tmp/{FILE_NAME}"

    all_projects = ProjectTable.objects.all()
    all_projects_lod = []

    LOGGER.info("Getting project data for %d projects...", ProjectTable.objects.count())

    for project in all_projects:
        project.update_external_fields(is_table_export=True)
        p_dict = model_to_dict(project)
        p_dict["last_edited_at"] = str(project.last_edited_at)

        all_projects_lod.append(p_dict)

        if len(all_projects_lod) % 10 == 0:
            LOGGER.info(
                "\t%6d / %d projects processed...",
                len(all_projects_lod),
                ProjectTable.objects.count(),
            )

    LOGGER.info("All project data obtained. Forming dataframe.")

    df = pd.DataFrame(all_projects_lod)

    cols = list(df.columns)

    first_columns = [
        "proj_description",
        "pa_number",
        "final_tier",
        "calculated_tier",
        "contract_value",
        "contracts_manager",
        "contracts_manager_email",
        "program_manager",
        "program_manager_email",
        "finance_manager",
        "finance_manager_email",
        "is_active",
        "start_date",
        "end_date",
        "segment",
        "sector",
        "division",
    ]

    cols.remove("id")
    for column in first_columns:
        cols.remove(column)

    cols = first_columns + cols

    # Reorder columns
    df = df[cols]

    LOGGER.info("Dataframe formed & columns reordered, sorting...")

    df = df.sort_values(by=["pa_number", "final_tier"])

    LOGGER.info("Dataframe Sorted. Creating Excel file...")

    # pylint: disable=abstract-class-instantiated
    writer = pd.ExcelWriter(
        TMP_FILE_NAME,
        engine="xlsxwriter",
        options={"remove_timezone": True, "nan_inf_to_errors": True},
    )

    SHEET_NAME = (
        datetime.now().astimezone(timezone("EST")).strftime("%m-%d-%Y %I %M%p %Z")
    )

    df.to_excel(writer, sheet_name=SHEET_NAME, index=False)

    workbook = writer.book
    worksheet = writer.sheets[SHEET_NAME]
    worksheet = autofit_columns(df, worksheet, workbook)

    writer.save()
