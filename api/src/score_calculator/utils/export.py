import os
from datetime import datetime
import logging
import glob
from pytz import timezone

from django.forms.models import model_to_dict
import pandas as pd

from xlsxwriter.utility import xl_rowcol_to_cell

from score_calculator.models.ProjectTable import ProjectTable
from tiering.utils.excel_utils import autofit_columns, apply_color_diff

from tiering.settings import BASE_DIR

LOGGER = logging.getLogger(__name__)
MODE = os.getenv("MODE", "dev")
HOST_NAME = os.getenv("HOST_NAME")
PORT_WEB = os.getenv("PORT_WEB")
HYPERLINK_COLUMN = "Tiering tool entry"
AUTO_TIER_CALCULATION_COLUMN = "Auto-Tier Calculation"


def build_sheet_for_change_tracking(project_group, sheet_name, columns, writer):
    """ Build a sheet from a group of programs or proposal. """

    # Form dataframe and add columns.
    if not project_group:
        project_group_df = pd.DataFrame(project_group)
        for column in columns:
            project_group_df[column] = ""
    else:
        project_group_df = pd.DataFrame(project_group)[columns]

    # If project group has proposals rename column for excel file.
    if "opportunity_id" in columns:
        project_group_df = project_group_df.rename(
            columns={"annual_revenue_in_millions": "proposal_value"}
        )

    # For some reason we have "NaN" in our data sometimes. Replace that with
    # blanks. This is probably from the original data import.

    project_group_df = project_group_df.replace("NaN", "")

    # Create an excel file out of the DF, but omit the version_id &
    # previous_version_id columns
    project_group_df.drop(["version_id", "previous_version_id"], axis=1).to_excel(
        writer, sheet_name=sheet_name, index=False, na_rep=""
    )

    # Auto fit columns and apply color diff.
    workbook = writer.book
    worksheet = writer.sheets[sheet_name]
    worksheet = autofit_columns(project_group_df, worksheet, workbook)

    # If project group has proposals rename column back to be used by versioning.
    if "opportunity_id" in columns:
        project_group_df = project_group_df.rename(
            columns={"proposal_value": "annual_revenue_in_millions"}
        )

    worksheet = apply_color_diff(project_group_df, worksheet, workbook)

    # Format as table
    worksheet.add_table(
        "A1:%s" % xl_rowcol_to_cell(len(project_group), len(columns) - 1),
        {"header_row": 0, "style": "None"},
    )

    # Freeze first three columns.
    worksheet.freeze_panes(1, 3)


def rearrange_dataframe_columns(project_group, sheet_name, project_group_df):
    """ Rearrange dataframe columns depending on project type. """

    # Use this array to rearrage columns.
    first_columns = [
        "pa_number",
        "proj_description",
        "final_tier",
        "auto_tier",
        "calculated_tier",
        "segment",
        "sector",
        "division",
        "contract_value",
        "contracts_manager",
        "contracts_manager_email",
        "program_manager",
        "program_manager_email",
        "bd_manager",
        "bd_manager_email",
        "finance_manager",
        "finance_manager_email",
        "is_active",
        "start_date",
        "end_date",
    ]
    remove_for_program = [
        "bd_manager",
        "bd_manager_email",
        "contract_number",
        "direct_sales",
        "international_domestic_commercial",
        "l3harris_role",
        "opportunity_type",
        "program_type",
        "proposal_contract_type",
        "sole_source",
        "solution_type",
        "strategic_beachhead",
        "strategic_importance",
        "teaming_content",
    ]
    remove_for_proposal = [
        "opportunity_id",
        "contract_number",
        "pa_number",
        "start_date",
        "end_date",
        "annual_oi_annual_gross_margin_in_millions",
        "customer",
        "dependency",
        "mr",
        "proposed_tier",
        "proposed_tier_justification",
        "rev_score",
        "schedule",
        "strategic",
        "sub_k_sc",
        "technical",
        "auto_tier",
    ]

    # Reorder columns.
    project_group_cols = list(project_group_df.columns)
    if not project_group:
        # Extra field that gets added from ProjectTable meta
        project_group_cols.remove("emaillog")
        # Sort for consistency with other tabs
        project_group_cols.sort()

    for column in first_columns:
        if column in project_group_cols:
            project_group_cols.remove(column)

    cols = first_columns + project_group_cols
    if "Program" in sheet_name:
        for column in remove_for_program:
            cols.remove(column)
    else:
        for column in remove_for_proposal:
            cols.remove(column)
        cols = ["opportunity_id"] + cols
    project_group_df = project_group_df[cols]

    return project_group_df


def make_hyperlink_column(project_group_df):
    """ Create excel column with hyperlinks to projects in the Tiering app. """

    url = ""
    project_group_df.insert(0, HYPERLINK_COLUMN, "")

    if MODE == "prod":
        url = f"https://{HOST_NAME}/score-calculator/"

    else:
        url = f"http://{HOST_NAME}:{PORT_WEB}/score-calculator/"

    for index, _ in project_group_df.iterrows():
        project_id = project_group_df["id"][index]
        hyperlink = f"{url}{project_id}"
        project_group_df.loc[index, HYPERLINK_COLUMN] = hyperlink

    return project_group_df


def add_auto_tier_calculation(project_group_df):
    """ Create Excel column with auto-tier calculation used. """

    project_group_df.insert(17, AUTO_TIER_CALCULATION_COLUMN, "")

    for index, _ in project_group_df.iterrows():
        contract_type = project_group_df["contract_type"][index]
        if contract_type:
            project_group_df.loc[index, AUTO_TIER_CALCULATION_COLUMN] = "CV/PoP/CT"
        else:
            project_group_df.loc[index, AUTO_TIER_CALCULATION_COLUMN] = "CV/PoP"

    return project_group_df


def build_sheet(project_group, sheet_name, writer):
    """ Build a sheet from a group of programs or proposal. """

    # Form dataframe.
    project_group_df = pd.DataFrame(project_group)

    # Add ProjectTable columns if group is empty.
    if not project_group:
        for f in ProjectTable._meta.get_fields():
            project_group_df[f.name] = ""

    project_group_df = rearrange_dataframe_columns(
        project_group, sheet_name, project_group_df
    )

    # If project group has proposals rename column.
    if "Proposal" in sheet_name:
        project_group_df = project_group_df.rename(
            columns={"annual_revenue_in_millions": "proposal_value"}
        )

    # Sort values.
    if "Program" in sheet_name:
        project_group_df = project_group_df.sort_values(by=["pa_number", "final_tier"])

    else:
        project_group_df = project_group_df.sort_values(by=["opportunity_id"])

    project_group_df = make_hyperlink_column(project_group_df)

    # Remove id column.
    project_group_df.drop("id", axis=1, inplace=True)

    # Add auto-tier calculation used column.
    if "Program" in sheet_name:
        project_group_df = add_auto_tier_calculation(project_group_df)

    # Create sheet.
    project_group_df.to_excel(writer, sheet_name=sheet_name, index=False)

    # Auto fit columns.
    workbook = writer.book
    worksheet = writer.sheets[sheet_name]
    autofit_columns(project_group_df, worksheet, workbook)


def export_complete_project_table_plus_people():
    """ Generate data dump of Tiering table + Contract/Program/Finance Managers """

    FILE_NAME = "tiering_complete_export*.xlsx"
    PATH = os.path.join(BASE_DIR, "score_calculator/cron/resources")

    # Since the export has a timestamp at the end, there's no way of replacing
    # it without knowing the exact timestamp. Also, we shouldn't leave old
    # exports in the temporary directory. For this reason, get a list of all
    # the file paths in the specified directory that contain the export name
    # and remove them (old exports).
    file_list = glob.glob(f"{PATH}/{FILE_NAME}")

    # Iterate over the list of file paths found and remove each file. These are
    # old exports that we need to remove.
    for file_path in file_list:
        try:
            os.remove(file_path)
        except Exception as err:
            LOGGER.exception("Error while deleting old export: %s", str(err))
            return False

    curr_date = datetime.now()
    curr_date_formatted = curr_date.strftime("%m-%d-%Y_%H-%M-%S")
    FILE_NAME = f"tiering_complete_export_{curr_date_formatted}.xlsx"
    PATH = os.path.join(BASE_DIR, "score_calculator/cron/resources", FILE_NAME)

    all_projects = ProjectTable.objects.all()

    # Group projects for sheets.
    program_active = []
    program_inactive = []
    proposal_active = []
    proposal_inactive = []

    LOGGER.info("Getting project data for %d projects...", ProjectTable.objects.count())

    project_count = 1
    for project in all_projects:
        p_dict = model_to_dict(project)
        p_dict["last_edited_at"] = str(project.last_edited_at)

        LOGGER.info(
            "Project: %s, Project type: %s.",
            project.proj_description,
            project.project_type,
        )

        # Append the project to the correct group.
        if project.project_type == "Pgm" and project.is_active:
            program_active.append(p_dict)
        elif project.project_type == "Pgm" and not project.is_active:
            program_inactive.append(p_dict)
        elif project.project_type == "Proposal" and project.is_active:
            proposal_active.append(p_dict)
        else:
            proposal_inactive.append(p_dict)

        if project_count % 10 == 0:
            LOGGER.info(
                "\t%6d / %d projects processed...",
                project_count,
                ProjectTable.objects.count(),
            )

        project_count = project_count + 1

    LOGGER.info("All project data obtained. Forming dataframe.")

    # pylint: disable=abstract-class-instantiated
    writer = pd.ExcelWriter(
        PATH,
        engine="xlsxwriter",
        options={"remove_timezone": True, "nan_inf_to_errors": True},
    )

    # Form a sheet for each group.
    build_sheet(program_active, "Program Active", writer)
    build_sheet(program_inactive, "Program Inactive", writer)
    build_sheet(proposal_active, "Proposal Active", writer)
    build_sheet(proposal_inactive, "Proposal Inactive", writer)

    writer.save()

    LOGGER.info("Dataframe formed, columns reordered, sorted & Excel file was created.")

    LOGGER.info(
        "Export complete tiering table script ran at %s.",
        datetime.now().astimezone(timezone("EST")).strftime("%m-%d-%Y %I %M%p %Z"),
    )

    return True
