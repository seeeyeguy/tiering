import pandas as pd
from xlsxwriter.utility import xl_rowcol_to_cell


def get_column_width(dfcol, columnName):
    """ Given a dataframe column, determine the widest field in it """
    dfcol = dfcol.astype(str)
    longest_value_len = dfcol.str.len().max()
    name_len = len(columnName)
    return longest_value_len if longest_value_len > name_len else name_len


def autofit_columns(dataframe, worksheet, workbook, MAX_LEN=80):
    """ Given a dataframe and XLSWriter vars, perform autofitting.
        Also account for case where some columns are too wide, and
        enable cell wrapping on those columns. """
    wrap_format = workbook.add_format({"text_wrap": True})

    i = 0

    for column in dataframe.columns:
        # Add a little buffer room to width
        width = get_column_width(dataframe[column], column) + 5

        if width > MAX_LEN:
            worksheet.set_column(
                first_col=i, last_col=i, width=MAX_LEN, cell_format=wrap_format
            )

        else:
            worksheet.set_column(i, i, width)

        i += 1

    return worksheet


def apply_color_diff(dataframe, worksheet, workbook):
    """ Given a dataframe and it's respective XLSWriter worksheet
        and workbook, perform a row-wise diff and highlight cells
        where the value changed while the proj_description was 
        held constant.
        
        Used to generate diff exports for Tiering's change tracking """

    SAME_PROJECT_KEY = "proj_description"

    # Declare highlighted format class
    highlighted = workbook.add_format({"bold": True})
    highlighted.set_pattern(1)  # solid fill
    highlighted.set_border(1)
    highlighted.set_bg_color("yellow")

    previous_row = None

    diff_column_blacklist = ["last_edited_at", "proj_description", "last_edited_by"]

    # We are disabling a pylint warning below because it's being stupid and
    # not realizing that I verify previous_row is not None before
    # subscripting.

    for index, row in dataframe.iterrows():
        if (
            previous_row is not None
            # pylint: disable=unsubscriptable-object
            and row[SAME_PROJECT_KEY] == previous_row[SAME_PROJECT_KEY]
        ):
            # Perform diff, highlight changes in previous_row (newer version)
            column_number = 0
            for column in dataframe.columns:
                # pylint: disable=unsubscriptable-object
                if pd.isna(row[column]) and pd.isna(previous_row[column]):
                    # Skip diffing NaN to NaN
                    continue

                # pylint: disable=unsubscriptable-object
                if (
                    column not in diff_column_blacklist
                    and row[column] != previous_row[column]
                ):
                    cell = xl_rowcol_to_cell(index, column_number)
                    value = previous_row[column]

                    print(
                        f"Change in {cell} ({column}): {previous_row[column]} --> {row[column]} "
                    )
                    worksheet.write(cell, value, highlighted)
                column_number += 1

        # else do nothing

        # Store this row so we can diff against it next iteration
        previous_row = row

    return worksheet
