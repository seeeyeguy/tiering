import logging
import pandas as pd
from xlsxwriter.utility import xl_rowcol_to_cell, xl_col_to_name

from reversion.models import Version

LOGGER = logging.getLogger(__name__)

EXTRA_COLUMN_WIDTH = 5


def get_column_width(dfcol, column_name):
    """Given a dataframe column, determine the widest field in it"""
    dfcol = dfcol.astype(str)
    longest_value_len = dfcol.str.len().max()
    name_len = len(column_name)
    if column_name == "Tiering tool entry":
        return name_len
    return longest_value_len if longest_value_len > name_len else name_len


def autofit_columns(dataframe, worksheet, workbook, MAX_LEN=80):
    """
    Given a dataframe and XLSWriter vars, perform autofitting.
    Also account for case where some columns are too wide, and
    enable cell wrapping on those columns.
    """
    wrap_format = workbook.add_format({"text_wrap": True})

    i = 0

    for column in dataframe.columns:
        # Add a little buffer room to width
        width = get_column_width(dataframe[column], column) + EXTRA_COLUMN_WIDTH

        if width > MAX_LEN:
            worksheet.set_column(
                first_col=i, last_col=i, width=MAX_LEN, cell_format=wrap_format
            )

        else:
            worksheet.set_column(i, i, width)

        i += 1

    return worksheet


# pylint: disable=too-many-arguments
def str_to_error(dataframe, worksheet, workbook, column, str_from, str_to):
    """
    Method to replace specific text in columns with specific other text
    which is colored red to signify some kind of error.
    Example: "[]" --> "No email recipients"
    """

    red_text = workbook.add_format()
    red_text.set_font_color("red")

    column_number = list(dataframe.columns).index(column)

    for index, row in dataframe.iterrows():
        if row[column] == str_from:
            cell = xl_rowcol_to_cell(index + 1, column_number)
            worksheet.write(cell, str_to, red_text)

    return worksheet


def apply_color_diff(dataframe, worksheet, workbook):
    """Given a dataframe and it's respective XLSWriter worksheet
    and workbook, perform a row-wise diff and highlight cells
    where the value changed while the proj_description was
    held constant.

    Used to generate diff exports for Tiering's change tracking"""

    # Declare highlighted format class
    highlighted = workbook.add_format({"bold": True})
    highlighted.set_pattern(1)  # solid fill
    highlighted.set_border(1)
    highlighted.set_bg_color("yellow")

    # Create separate highlighting format for contract value.
    # This is done because cell format overrides column format, so we set the
    # contract_value cell format this way.
    contract_value_highlighted = workbook.add_format(
        {"bold": True, "num_format": "$#,##0"}
    )
    contract_value_highlighted.set_pattern(1)  # solid fill
    contract_value_highlighted.set_border(1)
    contract_value_highlighted.set_bg_color("yellow")

    diff_column_blacklist = [
        "last_edited_at",
        "proj_description",
        "last_edited_by",
        "project_id",
        "previous_version_id",
        "version_id",
    ]

    for index, row in dataframe.iterrows():
        if not pd.isna(row["previous_version_id"]):
            LOGGER.info(
                "Getting versions %s and %s for comparison.",
                {row["version_id"]},
                {row["previous_version_id"]},
            )
            this_version = Version.objects.get(id=row["version_id"]).field_dict
            previous_version = Version.objects.get(
                id=row["previous_version_id"]
            ).field_dict

            # Perform diff, highlight changes in previous_row (newer version)
            column_number = 0
            for column in dataframe.columns:
                if column in diff_column_blacklist:
                    column_number += 1
                    continue

                if pd.isna(this_version[column]) and pd.isna(previous_version[column]):
                    # Skip diffing NaN to NaN
                    column_number += 1
                    continue

                current_value = this_version[column]
                previous_value = previous_version[column]

                if pd.isna(current_value) or current_value == "NaN":
                    current_value = ""

                if pd.isna(previous_value) or previous_value == "NaN":
                    previous_value = ""

                if current_value != previous_value:
                    cell = xl_rowcol_to_cell(index + 1, column_number)

                    LOGGER.info(
                        "Change in %s (%s): %s --> %s",
                        cell,
                        column,
                        previous_value,
                        current_value,
                    )

                    if column == "contract_value":
                        worksheet.write(cell, current_value, contract_value_highlighted)
                    else:
                        worksheet.write(cell, current_value, highlighted)
                    worksheet.write_comment(
                        cell, f"Previous Value:\n{previous_value}", {"font_size": 10}
                    )

                column_number += 1

    return worksheet


def format_contract_value_column(project_group_df, worksheet, workbook):
    """
    Build a sheet from a group of programs or proposal.

    Accepts:
        * project_group (list): List of active or inactive Programs or Proposals.
        * worksheet (XlsxWriter Worksheet): XlsxWriter Worksheet instance.
        * workbook (XlsxWriter Workbook): XlsxWriter Workbook instance.

    Returns:
        * N/A
    """
    contract_value_col_index = None

    if "contract_value" in project_group_df.columns:
        contract_value_col_index = project_group_df.columns.get_loc("contract_value")
    elif "Contract Value" in project_group_df.columns:
        contract_value_col_index = project_group_df.columns.get_loc("Contract Value")

    contract_value_col_letter = xl_col_to_name(contract_value_col_index)
    contract_value_format = workbook.add_format({"num_format": "$#,##0.00"})

    # Format contract_value column to dollars and set width to same from
    # autofit_columns() to prevent overriding it.
    worksheet.set_column(
        f"{contract_value_col_letter}:{contract_value_col_letter}",
        len("contract_value") + EXTRA_COLUMN_WIDTH,
        contract_value_format,
    )
