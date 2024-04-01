import os

from datetime import datetime
import glob
import logging
from shutil import copyfile
from django.forms.models import model_to_dict
from pytz import timezone

import pandas as pd
from openpyxl import load_workbook
from openpyxl.utils import get_column_letter
from xlsxwriter.utility import xl_rowcol_to_cell

from score_calculator.models.ProjectTable import ProjectTable
from tiering.models.EnterpriseTiering import EnterpriseTiering
from tiering.models.EnterprisePAMapping import EnterprisePAMapping
from tiering.utils.excel_utils import (
    autofit_columns,
    apply_color_diff,
    format_contract_value_column,
)

from tiering.settings import BASE_DIR

LOGGER = logging.getLogger(__name__)
MODE = os.getenv("MODE", "dev")
HOST_NAME = os.getenv("HOST_NAME")
PORT_WEB = os.getenv("PORT_WEB")
COMPOSE_PROJECT_NAME = os.getenv("COMPOSE_PROJECT_NAME")
HYPERLINK_COLUMN = "Tiering tool entry"
AUTO_TIER_CALCULATION_COLUMN = "Calculated Tier Calculation"
TMP_DIR = "/tmp/"
ETR_PIVOT_TABLE_PATH = "score_calculator/utils/resources/ETR_Pivot_Table_Template.xlsx"
ETR_COLUMN_WIDTH = 25


def build_sheet_for_change_tracking(project_group, sheet_name, columns, writer):
    """Build a sheet from a group of programs or proposal."""

    project_group_df = []

    # Form dataframe and add columns.
    project_group_df = []
    if not project_group:
        project_group_df = pd.DataFrame(project_group)
        for column in columns:
            project_group_df[column] = ""
    else:
        project_group_df = pd.DataFrame(project_group)[columns]

    # Rename columns for excel file.
    if "opportunity_id" in columns:
        project_group_df = project_group_df.rename(
            columns={
                "annual_revenue_in_millions": "proposal_value",
                "calculated_tier": "user_tier",
            }
        )
    else:
        project_group_df = project_group_df.rename(
            columns={"calculated_tier": "user_tier", "auto_tier": "calculated_tier"}
        )

    # For some reason we have "NaN" in our data sometimes. Replace that with
    # blanks. This is probably from the original data import.

    project_group_df = project_group_df.replace("NaN", "")

    # Create an excel file out of the DF, but omit the version_id &
    # previous_version_id columns
    project_group_df["last_edited_at"] = str(project_group_df["last_edited_at"])
    project_group_df.drop(["version_id", "previous_version_id"], axis=1).to_excel(
        writer, sheet_name=sheet_name, index=False, na_rep=""
    )

    # Auto fit columns and apply color diff.
    workbook = writer.book
    worksheet = writer.sheets[sheet_name]
    worksheet = autofit_columns(project_group_df, worksheet, workbook)
    format_contract_value_column(project_group_df, worksheet, workbook)

    # Rename columns back to be used by versioning.
    if "opportunity_id" in columns:
        project_group_df = project_group_df.rename(
            columns={
                "proposal_value": "annual_revenue_in_millions",
                "user_tier": "calculated_tier",
            }
        )
    else:
        project_group_df = project_group_df.rename(
            columns={"calculated_tier": "auto_tier", "user_tier": "calculated_tier"}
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
    """Rearrange dataframe columns depending on project type."""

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


def make_hyperlink_column(group_df, is_etr=False):
    """
    Create excel column with hyperlinks to projects in the Tiering app.

    Accepts:
        * group_df (Pandas dataframe): Dataframe with either ProjectTable or
          EnterpriseTiering data.
        * is_etr (bool): Default false, determines if dataframe contains Enterprise
          data or not.

    Returns:
        * group_df (Pandas dataframe): Updated dataframe with hyperlink column added.
    """

    url = ""
    group_df.insert(0, HYPERLINK_COLUMN, "")

    if is_etr:
        if MODE == "prod":
            url = f"https://{HOST_NAME}/enterprise/"

        else:
            url = f"http://{HOST_NAME}:{PORT_WEB}/enterprise/"

    else:
        if MODE == "prod":
            url = f"https://{HOST_NAME}/score-calculator/"

        else:
            url = f"http://{HOST_NAME}:{PORT_WEB}/score-calculator/"

    for index, _ in group_df.iterrows():
        project_id = group_df["id"][index]
        hyperlink = f"{url}{project_id}"
        group_df.loc[index, HYPERLINK_COLUMN] = hyperlink

    return group_df


def add_auto_tier_calculation(project_group_df):
    """
    Create Excel column with auto-tier calculation used.

    Accepts:
        * project_group_df (Pandas dataframe): Dataframe with ProjectTable data.

    Returns:
        * project_group_df (Pandas dataframe): Updated dataframe with auto tier column.
    """

    project_group_df.insert(17, AUTO_TIER_CALCULATION_COLUMN, "")

    for index, _ in project_group_df.iterrows():
        contract_type = project_group_df["contract_type"][index]
        if contract_type:
            project_group_df.loc[index, AUTO_TIER_CALCULATION_COLUMN] = "CV/PoP/CT"
        else:
            project_group_df.loc[index, AUTO_TIER_CALCULATION_COLUMN] = "CV/PoP"

    return project_group_df


def build_sheet(project_group, sheet_name, writer):
    """
    Build a sheet from a group of programs or proposal.

    Accepts:
        * project_group (list): List of active or inactive Programs or Proposals.
        * sheet_name (str): Name of sheet to be added to excel file.
        * writer (Pandas ExcelWriter): ExcelWriter used to write dataframes to excel.

    Returns:
        * N/A
    """

    # Form dataframe.
    project_group_df = pd.DataFrame(project_group)

    # Add ProjectTable columns if group is empty.
    if not project_group:
        for f in ProjectTable._meta.get_fields():
            project_group_df[f.name] = ""

    project_group_df = rearrange_dataframe_columns(
        project_group, sheet_name, project_group_df
    )

    # Rename columns for excel file.
    if "Proposal" in sheet_name:
        project_group_df = project_group_df.rename(
            columns={
                "annual_revenue_in_millions": "proposal_value",
                "calculated_tier": "user_tier",
            }
        )
    else:
        project_group_df = project_group_df.rename(
            columns={"calculated_tier": "user_tier", "auto_tier": "calculated_tier"}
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

    # Remove timezone data from dataframe datetime fields so that it can be written
    # to excel.
    if not project_group_df.empty:
        project_group_df["last_edited_at"] = project_group_df[
            "last_edited_at"
        ].dt.tz_localize(None)
        if "start_date" in project_group_df:
            project_group_df["start_date"] = project_group_df[
                "start_date"
            ].dt.tz_localize(None)
        if "end_date" in project_group_df:
            project_group_df["end_date"] = project_group_df["end_date"].dt.tz_localize(
                None
            )

    # Create sheet.
    project_group_df.to_excel(writer, sheet_name=sheet_name, index=False)

    # Auto fit columns and format contract value column.
    workbook = writer.book
    worksheet = writer.sheets[sheet_name]
    autofit_columns(project_group_df, worksheet, workbook)
    format_contract_value_column(project_group_df, worksheet, workbook)


def build_etr_sheet(enterprise_records, sheet_name, writer):
    """
    Build excel sheet for group of Enterprise Records.

    Accepts:
        * enterprise_records (list): List of active or inactive Enterprise Records.
        * sheet_name (str): Name of sheet to be added to excel file.
        * writer (Pandas ExcelWriter): ExcelWriter used to write dataframes to excel.

    Returns:
        * N/A
    """

    etr_column_order = [
        "etr_number",
        "etr_name",
        "etr_tier",
        "etr_segment",
        "etr_sector",
        "etr_division",
        "etr_is_active",
        "etr_last_edited_by",
        "etr_last_edited_at",
        "etr_comments",
        "id",
    ]

    # Form dataframe.
    enterprise_records_df = pd.DataFrame(enterprise_records)

    # Add EnterpriseTiering columns if group is empty.
    if not enterprise_records:
        for field in EnterpriseTiering._meta.get_fields():
            enterprise_records_df[field.name] = ""

    # Reorder columns.
    enterprise_records_df = enterprise_records_df[etr_column_order]

    enterprise_records_df = enterprise_records_df.sort_values(by=["etr_number"])

    enterprise_records_df = make_hyperlink_column(enterprise_records_df, is_etr=True)

    # Remove id column.
    enterprise_records_df.drop("id", axis=1, inplace=True)

    # Remove timezone data from dataframe so that it can be written to excel.
    if not enterprise_records_df.empty:
        enterprise_records_df["etr_last_edited_at"] = enterprise_records_df[
            "etr_last_edited_at"
        ].dt.tz_localize(None)

    # Create sheet.
    enterprise_records_df.to_excel(writer, sheet_name=sheet_name, index=False)

    # Auto fit columns.
    workbook = writer.book
    worksheet = writer.sheets[sheet_name]
    autofit_columns(enterprise_records_df, worksheet, workbook)


def get_etr_active_inactive_lists():
    """
    Returns a list of all active Enterprise Records and a list of all inactive
    Enterprise Records.
    """
    all_enterprise_records = EnterpriseTiering.objects.all()
    etr_active = []
    etr_inactive = []

    for enterprise_record in all_enterprise_records:
        etr_dict = model_to_dict(enterprise_record)
        etr_dict["etr_last_edited_at"] = enterprise_record.etr_last_edited_at
        if enterprise_record.etr_is_active:
            etr_active.append(etr_dict)
        else:
            etr_inactive.append(etr_dict)

    return etr_active, etr_inactive


def export_complete_project_table_plus_people():
    """
    Generate data dump of Tiering table + Contract/Program/Finance Managers along with
    Enterprise Tiering data.
    """

    file_name = ""
    file_name_search = ""
    compose_project_formatted = COMPOSE_PROJECT_NAME.strip('"')

    curr_date = datetime.now()
    curr_date_formatted = curr_date.strftime("%m-%d-%Y_%H-%M-%S")

    if MODE == "prod":
        file_name = f"tiering_complete_export_{curr_date_formatted}.xlsx"
        file_name_search = "tiering_complete_export_*.xlsx"
    else:
        file_name = (
            f"{compose_project_formatted}_complete_export_{curr_date_formatted}.xlsx"
        )
        file_name_search = f"{compose_project_formatted}_complete_export_*.xlsx"

    PATH = os.path.join(BASE_DIR, TMP_DIR, file_name)
    SEARCH_PATH = os.path.join(BASE_DIR, TMP_DIR, file_name_search)

    # Since the export has a timestamp at the end, there's no way of replacing
    # it without knowing the exact timestamp. Also, we shouldn't leave old
    # exports in the temporary directory. For this reason, get a list of all
    # the file paths in the specified directory that contain the export name
    # and remove them (old exports).
    file_list = glob.glob(f"{SEARCH_PATH}")

    # Iterate over the list of file paths found and remove each file. These are
    # old exports that we need to remove.
    for file_path in file_list:
        try:
            os.remove(file_path)
        except Exception as err:
            LOGGER.exception("Error while deleting old export: %s", str(err))

    all_projects = ProjectTable.objects.all()

    # Group projects for sheets.
    program_active = []
    program_inactive = []
    proposal_active = []
    proposal_inactive = []

    for project in all_projects:
        p_dict = model_to_dict(project)
        p_dict["last_edited_at"] = project.last_edited_at

        # Append the project to the correct group.
        if project.project_type == "Pgm" and project.is_active:
            program_active.append(p_dict)
        elif project.project_type == "Pgm" and not project.is_active:
            program_inactive.append(p_dict)
        elif project.project_type == "Proposal" and project.is_active:
            proposal_active.append(p_dict)
        else:
            proposal_inactive.append(p_dict)

    etr_active, etr_inactive = get_etr_active_inactive_lists()

    # pylint: disable=abstract-class-instantiated
    writer = pd.ExcelWriter(
        PATH,
        engine="xlsxwriter",
        engine_kwargs={"options": {"remove_timezone": True, "nan_inf_to_errors": True}},
    )

    # Form a sheet for each group.
    build_sheet(program_active, "Program Active", writer)
    build_sheet(program_inactive, "Program Inactive", writer)
    build_sheet(proposal_active, "Proposal Active", writer)
    build_sheet(proposal_inactive, "Proposal Inactive", writer)
    build_etr_sheet(etr_active, "Enterprise Active", writer)
    build_etr_sheet(etr_inactive, "Enterprise Inactive", writer)

    writer.close()

    LOGGER.info(
        "Export complete tiering table script ran at %s.",
        datetime.now().astimezone(timezone("EST")).strftime("%m-%d-%Y %I %M%p %Z"),
    )


def summarize_export_columns(project_group_df, enterprise_records_df):
    """
    Copy specific program columns and rename them for summarized excel export.

    Accepts:
        * project_group_df (Pandas dataframe): Dataframe with ProjectTable data.
        * enterprise_records_df (Pandas dataframe): Dataframe with EnterpriseTiering
          data.

    Returns:
        * summarized_df (Pandas dataframe): Dataframe that contains both active
          ProjectTable and EnterpriseTiering data for specific renamed columns.
    """

    # Dictionary used to obtain certain columns and rename them.
    summarized_columns = {
        "Tiering tool entry": "Tiering tool entry",
        "pa_number": "PA Number",
        "proj_description": "Description",
        "contract_value": "Contract Value",
        "auto_tier": "Calculated Tier",
        "calculated_tier": "User Tier",
        "final_tier": "Final Tier",
        "proposed_tier": "Proposed Tier",
        "proposed_tier_justification": "Justification for Override",
        "override_tier": "Override Tier",
        "segment": "Segment",
        "sector": "Sector",
        "division": "Division",
        "associated_etr": "Associated ETR",
        "program_manager": "PM",
        "last_edited_at": "Last Edited",
    }

    # Create hyperlink column before copying and combining dataframes.
    project_group_df = make_hyperlink_column(project_group_df, is_etr=False)
    enterprise_records_df = make_hyperlink_column(enterprise_records_df, is_etr=True)

    # Combine the ProjectTable and EnterpriseTiering dataframes.
    frames = [project_group_df, enterprise_records_df]
    summarized_df = pd.concat(frames)

    # Set dataframe to only have summarized excel columns.
    summarized_df = summarized_df[summarized_columns.keys()]

    # Rename columns to not be Project Table field names
    summarized_df = summarized_df.rename(columns=summarized_columns)

    return summarized_df


def apply_summarized_highlight(workbook, worksheet, summarized_project_df):
    """
    Apply highlight formatting to "Final Tier" and "Last Edited At" columns of the
    summarized tiering excel export.
    """

    # Set up highlight formatting for Final Tier column.
    final_tier_highlight = workbook.add_format({"pattern": 1, "border": 1})
    final_tier_highlight.set_font_color("brown")
    final_tier_highlight.set_bg_color("#FFCCCB")  # light red

    final_tier_row_index = 1
    final_tier_column_index = summarized_project_df.columns.get_loc("Final Tier")

    # Iterate through each value of the Final Tier column.
    for final_tier in summarized_project_df["Final Tier"]:
        # If current cell is NaN, change value to "Not Tiered" and apply highlight.
        if pd.isna(final_tier):
            cell = xl_rowcol_to_cell(final_tier_row_index, final_tier_column_index)
            worksheet.write(cell, "Not Tiered", final_tier_highlight)

        final_tier_row_index += 1

    # Set up highlight formatting for Last Edited column.
    # There needs to be separate formatting for each highlight or changes to the format
    # will overwrite current highlighting settings.
    last_edited_highlight_red = workbook.add_format({"pattern": 1, "border": 1})
    last_edited_highlight_red.set_bg_color("red")

    last_edited_highlight_yellow = workbook.add_format({"pattern": 1, "border": 1})
    last_edited_highlight_yellow.set_bg_color("yellow")

    last_edited_highlight_green = workbook.add_format({"pattern": 1, "border": 1})
    last_edited_highlight_green.set_bg_color("green")

    today = datetime.now().astimezone(timezone("UTC"))
    last_edited_row_index = 1
    last_edited_column_index = summarized_project_df.columns.get_loc("Last Edited")

    # Iterate through each value of the Last Edited column.
    for last_edited_date in summarized_project_df["Last Edited"]:
        date_difference = (today - last_edited_date).days
        cell = xl_rowcol_to_cell(last_edited_row_index, last_edited_column_index)

        # Depending on how old the last_edited_date is, apply corresponding highlight.
        if date_difference >= 365:
            worksheet.write(
                cell, last_edited_date.strftime("%Y-%m-%d"), last_edited_highlight_red
            )
        elif 300 <= date_difference < 365:
            worksheet.write(
                cell,
                last_edited_date.strftime("%Y-%m-%d"),
                last_edited_highlight_yellow,
            )
        else:
            worksheet.write(
                cell, last_edited_date.strftime("%Y-%m-%d"), last_edited_highlight_green
            )

        last_edited_row_index += 1


def build_summarized_sheet(project_group, enterprise_group, sheet_name, writer):
    """
    Build a sheet from a group of active programs and active enterprise records for
    summarized export.

    Accepts:
        * project_group (list): List of ProjectTable data dictionaries.
        * enterprise_group (list): List of EnterpriseTiering data dictionaries.
        * sheet_name (str): Name of sheet to be added to excel file.
        * writer (Pandas ExcelWriter): ExcelWriter used to write dataframes to excel.

    Returns:
        * N/A
    """

    # Dictionary used to obtain certain columns and rename them.
    etr_record_columns = {
        "id": "id",
        "etr_number": "pa_number",
        "etr_name": "proj_description",
        "etr_tier": "final_tier",
        "etr_segment": "segment",
        "etr_sector": "sector",
        "etr_division": "division",
        "etr_total_contract_value": "contract_value",
        "etr_last_edited_at": "last_edited_at",
    }

    # Form ProjectTable dataframe.
    project_group_df = pd.DataFrame(project_group)

    # Form EnterpriseTiering dataframe.
    enterprise_records_df = pd.DataFrame(enterprise_group)

    # Rename EnterpriseTiering columns to be Project Table field names.
    # This is done so that both ProjectTable and EntepriseTiering dataframes share the
    # same column names and can be concatenated.
    if not enterprise_records_df.empty:
        enterprise_records_df = enterprise_records_df[etr_record_columns.keys()]
        enterprise_records_df = enterprise_records_df.rename(columns=etr_record_columns)

    # Create summarized dataframe from ProjectTable and EnterpriseTiering dataframes.
    summarized_df = summarize_export_columns(project_group_df, enterprise_records_df)

    # Remove timezone data before calculations so that it can be written to excel.
    summarized_df["Last Edited"] = summarized_df["Last Edited"].dt.tz_localize(None)

    # Create sheet.
    summarized_df.to_excel(writer, sheet_name=sheet_name, index=False)

    # Add timezone data back so that calculations can be done for highlighting.
    summarized_df["Last Edited"] = summarized_df["Last Edited"].dt.tz_localize("UTC")

    workbook = writer.book
    worksheet = writer.sheets[sheet_name]

    # Apply cell updates and highlights to Final Tier, Last Edited,
    # and Contract Value columns.
    apply_summarized_highlight(workbook, worksheet, summarized_df)
    format_contract_value_column(summarized_df, worksheet, workbook)

    # Auto fit columns.
    autofit_columns(summarized_df, worksheet, workbook)


def generate_summarized_project_table():
    """
    Generate paired down export of Tiering table for active Programs with fewer
    columns.
    """

    compose_project_formatted = COMPOSE_PROJECT_NAME.strip('"')
    FILE_NAME = "tiering_summarized_export.xlsx"
    TMP_FILE_NAME = f"{TMP_DIR}{compose_project_formatted}_{FILE_NAME}"

    active_programs = ProjectTable.objects.filter(project_type="Pgm", is_active=True)
    active_enterprise_records = EnterpriseTiering.objects.filter(etr_is_active=True)

    active_programs_list = []
    active_enterprise_records_list = []

    for project in active_programs:
        p_dict = project.__dict__
        active_programs_list.append(p_dict)

    for record in active_enterprise_records:
        record_dict = record.__dict__
        active_enterprise_records_list.append(record_dict)

    # pylint: disable=abstract-class-instantiated
    writer = pd.ExcelWriter(
        TMP_FILE_NAME,
        engine="xlsxwriter",
        engine_kwargs={"options": {"remove_timezone": True, "nan_inf_to_errors": True}},
    )

    # Build sheet for summarized export for active programs.
    build_summarized_sheet(
        active_programs_list, active_enterprise_records_list, "Program Active", writer
    )

    writer.close()

    LOGGER.info(
        "Export summarized tiering table script ran at %s.",
        datetime.now().astimezone(timezone("EST")).strftime("%m-%d-%Y %I %M%p %Z"),
    )


def enterprise_export_columns(enterprise_records_df, enterprise_pa_mappings_df):
    """
    Add specific columns from EnterpriseTiering table to each EnterprisePAMapping
    dataframe row for enterprise tiering excel export.

    Accepts:
        * enterprise_records_df (Pandas dataframe): Dataframe that contains all active
          Enterprise Records.
        * enterprise_pa_mapping_df (Pandas dataframe): Dataframe that contains all
          ETR PA Mappings.

    Returns:
        * merged_df (Pandas dataframe): Dataframe that contains both ETR PA Mapping and
          EnterpriseTiering data for specific renamed columns.
    """

    ordered_etr_columns_mapping = {
        "etr_number": "ETR Number",
        "etr_name": "ETR Name",
        "etr_tier": "ETR Tier",
        "pa_number": "PA Number",
        "program_name": "Program Name",
        "program_in_tiering": "Program in Tiering",
        "etr_segment": "Segment",
        "etr_sector": "Sector",
        "etr_division": "Division",
        "etr_total_contract_value": "Total Contract Value",
    }

    # Rename ETR PA Mapping etr_number_id so it can be merged with Enterprise Tiering.
    enterprise_pa_mappings_df = enterprise_pa_mappings_df.rename(
        columns={"etr_number_id": "etr_number"}
    )
    # Merge ETR Records and ETR PA Mappings dataframes.
    merged_df = enterprise_records_df.merge(
        enterprise_pa_mappings_df, how="left", on="etr_number"
    )
    # Rename column names to not have database names.
    merged_df = merged_df.rename(columns=ordered_etr_columns_mapping)
    # Reduce dataframe to only have certain columns.
    merged_df = merged_df[ordered_etr_columns_mapping.values()]
    # Sort dataframe rows by ETR Number.
    merged_df = merged_df.sort_values(by=["ETR Number"])

    return merged_df


def generate_enterprise_tiering_table():
    """Generate export for Enterprise Tiering Records."""

    compose_project_name = COMPOSE_PROJECT_NAME.strip('"')
    FILE_NAME = "enterprise_tiering_export.xlsx"
    TMP_FILE_NAME = f"{TMP_DIR}{compose_project_name}_{FILE_NAME}"

    etr_records = EnterpriseTiering.objects.filter(etr_is_active=True).values()
    etr_pa_mappings = EnterprisePAMapping.objects.all().values()

    # Form dataframe for ETR Records.
    enterprise_records_df = pd.DataFrame(etr_records)
    # Form dataframe for ETR PA Mappings.
    enterprise_pa_mappings_df = pd.DataFrame(etr_pa_mappings)

    # Add EnterpriseTiering data to dataframe for each ETR PA mapping.
    merged_df = enterprise_export_columns(
        enterprise_records_df, enterprise_pa_mappings_df
    )

    # Copy Excel file to have pivot table template.
    copyfile(ETR_PIVOT_TABLE_PATH, TMP_FILE_NAME)

    # pylint: disable=abstract-class-instantiated
    with pd.ExcelWriter(
        TMP_FILE_NAME, engine="openpyxl", mode="a", if_sheet_exists="replace"
    ) as writer:
        merged_df.to_excel(writer, sheet_name="EnterpriseTiering", index=False)

    workbook = load_workbook(TMP_FILE_NAME)
    worksheet = workbook["EnterpriseTiering"]

    # Set columns to fixed width by iterating through each cell in the first row of
    # the sheet.
    # get_column_letter returns the column's associated letter. This is used because
    # openpyxl column_dimensions access is letter based, not index based.
    # cell.column gives the index of the current column.
    for cell in worksheet[1]:
        worksheet.column_dimensions[
            get_column_letter(cell.column)
        ].width = ETR_COLUMN_WIDTH

    # Format Total Contract Value column.
    for row in worksheet:
        row[-1].number_format = "$#,##0.00"

    workbook.save(filename=TMP_FILE_NAME)
