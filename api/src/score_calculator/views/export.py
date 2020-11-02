from email.mime.application import MIMEApplication
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
import json
import logging
import smtplib

from django.forms.models import model_to_dict
from django.views.decorators.csrf import csrf_exempt
from django.http import HttpResponse
from dateutil.parser import parse
import pandas as pd


from reversion.models import Version
from xlsxwriter.utility import xl_rowcol_to_cell

from dsa_auth.decorators import (
    tiering_users_only,
    use_authentication,
    tiering_admins_only,
)
from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.revisions import query_changes_in_daterange
from score_calculator.utils.query import filter_email_log
from tiering.settings import SERVER, FROM, PORT
from tiering.utils.email_utils import (
    get_missing_program_contracts_manager,
    get_contract_manager_email_list,
    get_program_manager_email_list,
)
from tiering.utils.excel_utils import autofit_columns, apply_color_diff, str_to_error
from tiering.utils.pmo_exception import PMOException
from tiering.utils.pmeo_utils import (
    get_finance_manager,
    get_start_date,
    get_contract_value,
    get_end_date,
)


LOGGER = logging.getLogger(__name__)


# Helper ripped from CAC codebase
# https://lnsvr0329.gcsd.harris.com:8443/bitbucket/projects/DSA/repos/common-activity-code/browse/api/src/wbs_mgmt/views/wbs_doc.py?at=refs%2Fheads%2Fdev
def create_file_download_http_response(f):
    """ Create http response for downloading excel file"""
    if f.endswith(".xlsx") or f.endswith(".xls"):
        with open(f, "rb") as fileptr:
            response = HttpResponse(
                fileptr.read(),
                content_type=(
                    "application/vnd.openxmlformats-"
                    "officedocument.spreadsheetml.sheet"
                ),
            )
            response["Content-Disposition"] = 'attachment; filename="%s"' % str(f[5:])
            LOGGER.info("Sending File(%s) to Client", f)
            return response

    message = "Downloading files of format '.%s' not supported at this time." % (
        f.split(".")[-1]
    )
    LOGGER.error(message)
    return HttpResponse(message, status=500, safe=False)


@csrf_exempt
@use_authentication
@tiering_users_only
def get_query_export(request):
    """ Get programs which have changed over the specified date range
        and export results as an Excel file

        * Requires parameters `start_date` and `end_date` which define
          the daterange bound for the query. These dates must include
          Timezone information or the query will fail.
        * Also supports an optional parameter `new_only` to support
          querying for programs that were first added during the date
          range.

        TODO: Validate incoming dates have Timezone info, throw error \
              or otherwise handle case that they do not appropriately """

    data = json.load(request)

    start_date = parse(data["start_date"])
    end_date = parse(data["end_date"])
    new_only = data["new_only"]
    source = data["source"]

    new_only = new_only == "true"

    LOGGER.info(
        "Export changes in date range:\n  - [%s --> %s] \n  - [new only = %s]",
        start_date,
        end_date,
        new_only,
    )

    results = query_changes_in_daterange(start_date, end_date, new_only, source)

    # results takes the form
    # {
    #   "proj_description": [<Revision>, <Revision>, <Revision>],
    #   ...
    # }
    # We want to do
    # results --> array of revisions --> pandas df
    # --> excel file --> download
    #
    # As per stakeholder discussion logged in PMO-120 ticket,
    # desired export format is to show **all** columns of each
    # row (being a single revision), and highlight values that
    # have changed
    #
    # This means we're going to need to do a good bit of querying
    # and comparison.

    all_revisions = []
    for key in results:
        # "proj_description": [<Revision>, <Revision>, <Revision>],
        for version in results[key]:
            obj = version.field_dict

            # Add in the version id  & prev versionn id to simplify diff
            # generation. This is not included in the final excel export
            obj["version_id"] = version.id

            # all_versions takes form like [1010, 1009, 1008, 1007, 308]
            all_versions = [
                v.id for v in Version.objects.filter(object_id=version.object.id)
            ]

            # obj["version_id"] should be in all_versions
            if obj["version_id"] in all_versions:
                # Previous version is the next index over from obj["version_id"]
                # in all_versions
                index = all_versions.index(obj["version_id"])

                if index + 1 < len(all_versions):
                    obj["previous_version_id"] = all_versions[index + 1]
                else:
                    # index was the last value in the list
                    # --> this is the first version of the project
                    obj["previous_version_id"] = None

            else:
                LOGGER.exception(
                    (
                        "Something is very broken with project %s "
                        "(%d)'s revision history: %s"
                    ),
                    obj["proj_description"],
                    obj["version_id"],
                    all_versions,
                )

            all_revisions.append(obj)

    # Reorder columns to have more important things first
    reordered_columns = [
        "id",
        "pa_number",
        "proj_description",
        "project_type",
        "last_edited_by",
        "last_edited_at",
        "is_active",
        "final_tier",
        "calculated_tier",
        "proposed_tier",
        "override_tier",
        "proposed_tier_justification",
        "impact",
        "risk",
        "combined_score",
        "segment",
        "sector",
        "division",
        "annual_revenue_in_millions",
        "annual_oi_annual_gross_margin_in_millions",
        "contract_type",
        "customer",
        "dependency",
        "mr",
        "schedule",
        "strategic",
        "sub_k_sc",
        "technical",
        "opportunity_id",
        "mp",
        "contract_number",
        "comments",
        "version_id",
        "previous_version_id",
    ]

    pdf = pd.DataFrame(all_revisions)[reordered_columns]

    # For some reason we have "NaN" in our data sometimes. Replace that with
    # blanks. This is probably from the original data import.

    pdf = pdf.replace("NaN", "")

    PREFIX = "%s_PROJECTS" % ("NEW" if new_only else "CHANGED")

    TMP_FILE_NAME = "/tmp/%s_%s_TO_%s.xls" % (
        PREFIX,
        str(start_date)[0:10],
        str(end_date)[0:10],
    )

    # pylint: disable=abstract-class-instantiated
    writer = pd.ExcelWriter(
        TMP_FILE_NAME,
        engine="xlsxwriter",
        options={"remove_timezone": True, "nan_inf_to_errors": True},
    )

    # Create an excel file out of the DF, but omit the version_id &
    # previous_version_id columns
    pdf.drop(["version_id", "previous_version_id"], axis=1).to_excel(
        writer, sheet_name=PREFIX, index=False, na_rep=""
    )
    workbook = writer.book
    worksheet = writer.sheets[PREFIX]
    worksheet = autofit_columns(pdf, worksheet, workbook)
    worksheet = apply_color_diff(pdf, worksheet, workbook)

    # Format as table
    worksheet.add_table(
        "A1:%s" % xl_rowcol_to_cell(len(all_revisions), len(reordered_columns) - 1),
        {"header_row": 0, "style": "None"},
    )

    worksheet.freeze_panes(1, 3)
    writer.save()

    # print(pdf)
    LOGGER.info(pdf)
    LOGGER.info("Generating %s...", TMP_FILE_NAME)

    return create_file_download_http_response(TMP_FILE_NAME)


@csrf_exempt
@use_authentication
@tiering_users_only
def get_email_log_export(request):
    """ Generate a file download of the specified email log query """

    data = json.load(request)
    LOGGER.info("Search emails, query: %s", data)

    ret = filter_email_log(data, -1)

    # List of dictionaries
    emails = ret["emails"]

    # Convert to pandas df
    emails_pdf = pd.DataFrame(emails)[
        [
            "project",
            "pa_number",
            "recipients",
            "case",
            "email_succeeded",
            "date_sent",
            "id",
        ]
    ].rename(
        {
            "project": "Project Name",
            "pa_number": "PA Number",
            "recipients": "Recipients",
            "case": "Type of Email",
            "email_succeeded": "Email was Sent?",
            "date_sent": "Email Attempt Date",
        },
        axis=1,
    )

    emails_pdf = emails_pdf.drop("id", axis=1)

    TMP_FILE_NAME = "/tmp/tiering_email_export.xlsx"

    # pylint: disable=abstract-class-instantiated
    writer = pd.ExcelWriter(
        TMP_FILE_NAME,
        engine="xlsxwriter",
        options={"remove_timezone": True, "nan_inf_to_errors": True},
    )

    emails_pdf.to_excel(writer, sheet_name="emails", index=False, na_rep="")

    workbook = writer.book
    worksheet = writer.sheets["emails"]
    worksheet = autofit_columns(emails_pdf, worksheet, workbook)
    worksheet = str_to_error(
        emails_pdf, worksheet, workbook, "Recipients", "[]", "No email recipients"
    )

    writer.save()

    LOGGER.info(emails_pdf)

    return create_file_download_http_response(TMP_FILE_NAME)


@csrf_exempt
@use_authentication
@tiering_admins_only
def get_missing_pm_export(request):
    """ Generate a file download for missing program managers or contracts manager """

    emails_pdf = get_missing_program_contracts_manager()
    if emails_pdf.empty:
        raise PMOException("ProjectTable does not exist", status=500)

    TMP_FILE_NAME = "/tmp/tiering_missing_program.xlsx"

    # pylint: disable=abstract-class-instantiated
    writer = pd.ExcelWriter(
        TMP_FILE_NAME,
        engine="xlsxwriter",
        options={"remove_timezone": True, "nan_inf_to_errors": True},
    )

    emails_pdf.to_excel(writer, sheet_name="missing", index=False, na_rep="")

    workbook = writer.book
    worksheet = writer.sheets["missing"]
    worksheet = autofit_columns(emails_pdf, worksheet, workbook)

    writer.save()

    LOGGER.info(emails_pdf)

    return create_file_download_http_response(TMP_FILE_NAME)


@csrf_exempt
@use_authentication
@tiering_admins_only
def export_complete_project_table_plus_people(request):
    """ Generate data dump of Tiering table + Contract/Program/Finance Managers """

    FILE_NAME = "tiering_data_dump.xlsx"
    TMP_FILE_NAME = f"/tmp/{FILE_NAME}"

    all_projects = ProjectTable.objects.all()
    all_projects_lod = []

    for project in all_projects:
        p_dict = model_to_dict(project)
        p_dict["last_edited_at"] = str(project.last_edited_at)
        try:
            contract_manager = get_contract_manager_email_list(project.pa_number)
            p_dict["contract_manager"] = (
                ", ".join(contract_manager) if contract_manager else ""
            )
        except IndexError:
            pass
        try:
            program_manager = get_program_manager_email_list(project.pa_number)
            p_dict["program_manager"] = (
                ", ".join(program_manager) if program_manager else ""
            )
        except IndexError:
            pass

        try:
            finance_manager = get_finance_manager(project.pa_number)
            p_dict["finance_manager"] = (
                finance_manager if finance_manager != "Not Specified" else ""
            )
        except IndexError:
            pass

        try:
            contract_value = get_contract_value(project.pa_number)
            p_dict["contract_value"] = (
                contract_value if contract_value != "Not Specified" else ""
            )
        except IndexError:
            pass

        try:
            start_date = get_start_date(project.pa_number)
            p_dict["start_date"] = start_date if start_date != "Not Specified" else ""
        except IndexError:
            pass

        try:
            end_date = get_end_date(project.pa_number)
            p_dict["end_date"] = end_date if end_date != "Not Specified" else ""
        except IndexError:
            pass

        all_projects_lod.append(p_dict)

    df = pd.DataFrame(all_projects_lod)

    cols = list(df.columns)

    first_columns = [
        "proj_description",
        "pa_number",
        "final_tier",
        "calculated_tier",
        "contract_value",
        "contract_manager",
        "program_manager",
        "finance_manager",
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

    df = df.sort_values(by=["pa_number", "final_tier"])

    # pylint: disable=abstract-class-instantiated
    writer = pd.ExcelWriter(
        TMP_FILE_NAME,
        engine="xlsxwriter",
        options={"remove_timezone": True, "nan_inf_to_errors": True},
    )

    SHEET_NAME = "Tiering Data Dump"

    df.to_excel(writer, sheet_name=SHEET_NAME, index=False)

    workbook = writer.book
    worksheet = writer.sheets[SHEET_NAME]
    worksheet = autofit_columns(df, worksheet, workbook)

    writer.save()

    # Get user email address
    user_email_addr = request.user.email

    # Send email to user
    email_text = """ Your Tiering data dump should be attached to this email. """

    message = MIMEMultipart()

    message["Subject"] = "Your requested Tiering data dump"
    message["From"] = FROM
    message["To"] = user_email_addr
    message.attach(MIMEText(email_text))

    with open(TMP_FILE_NAME, "rb") as file:
        file_binary = MIMEApplication(file.read(), Name=FILE_NAME)
        # After the file is closed
        file_binary["Content-Disposition"] = 'attachment; filename="%s"' % FILE_NAME
        message.attach(file_binary)

    with smtplib.SMTP(SERVER, PORT) as server:
        server.sendmail(FROM, user_email_addr, message.as_string())

    # return create_file_download_http_response(TMP_FILE_NAME)
    return HttpResponse()
