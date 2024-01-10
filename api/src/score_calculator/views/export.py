import os
import json
import logging
import glob
from datetime import timedelta

from django.views.decorators.csrf import csrf_exempt
from django.http import HttpResponse
from dateutil.parser import parse
import pandas as pd
import django_rq
from django_rq import job as job_decorator

from reversion.models import Version

from dsa_auth.decorators import (
    use_authentication,
    tiering_users_only,
    tiering_admins_only,
)
from score_calculator.utils.revisions import query_changes_in_daterange
from score_calculator.utils.query import filter_email_log, get_pursuit_priorities
from score_calculator.utils.export import (
    build_sheet_for_change_tracking,
    export_complete_project_table_plus_people as generate_complete_tiering_table_report,
    generate_summarized_project_table,
    generate_enterprise_tiering_table,
)
from tiering.settings import BASE_DIR
from tiering.utils.email_utils import get_missing_program_contracts_manager
from tiering.utils.excel_utils import autofit_columns, str_to_error
from tiering.utils.pmo_exception import PMOException


LOGGER = logging.getLogger(__name__)

MODE = os.getenv("MODE", "dev")
COMPOSE_PROJECT_NAME = os.getenv("COMPOSE_PROJECT_NAME")
NUM_MIN_DELAY = 1  # Time in minutes to schedule jobs.
REFRESH_COMPLETE_TIERING_TABLE_REPORT_JOB_NAME = "refresh_complete_tiering_table_report"
TMP_DIR = "/tmp/"


# Helper ripped from CAC codebase
# https://lnsvr0329.gcsd.harris.com:8443/bitbucket/projects/DSA/repos/common-activity-code/browse/api/src/wbs_mgmt/views/wbs_doc.py?at=refs%2Fheads%2Fdev
def create_file_download_http_response(f):
    """Create http response for downloading excel file"""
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

    programs = []
    proposals = []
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

            if obj["project_type"] == "Proposal":
                proposals.append(obj)
            else:
                programs.append(obj)

    # Reorder columns to have more important things first
    programs_columns = [
        "id",
        "pa_number",
        "proj_description",
        "project_type",
        "last_edited_by",
        "last_edited_at",
        "is_active",
        "final_tier",
        "auto_tier",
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
        "contract_value",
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
        "mp",
        "comments",
        "version_id",
        "previous_version_id",
    ]

    proposal_columns = [
        "id",
        "opportunity_id",
        "proj_description",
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
        "contract_value",
        "annual_revenue_in_millions",
        "contract_type",
        "strategic_importance",
        "program_type",
        "solution_type",
        "sole_source",
        "strategic_beachhead",
        "l3harris_role",
        "opportunity_type",
        "mp",
        "comments",
        "version_id",
        "previous_version_id",
    ]

    PREFIX = "%s_PROJECTS" % ("NEW" if new_only else "CHANGED")

    compose_project_formatted = COMPOSE_PROJECT_NAME.strip('"')

    TMP_FILE_NAME = "/tmp/%s_%s_%s_TO_%s.xlsx" % (
        compose_project_formatted,
        PREFIX,
        str(start_date)[0:10],
        str(end_date)[0:10],
    )

    # pylint: disable=abstract-class-instantiated
    writer = pd.ExcelWriter(
        TMP_FILE_NAME,
        engine="xlsxwriter",
        engine_kwargs={"options": {"remove_timezone": True, "nan_inf_to_errors": True}},
    )

    build_sheet_for_change_tracking(programs, "Programs", programs_columns, writer)
    build_sheet_for_change_tracking(proposals, "Proposals", proposal_columns, writer)

    writer.close()

    LOGGER.info("Generating %s...", TMP_FILE_NAME)

    return create_file_download_http_response(TMP_FILE_NAME)


@csrf_exempt
@use_authentication
@tiering_admins_only
def get_email_log_export(request):
    """Generate a file download of the specified email log query"""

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
            "opportunity_id",
            "recipients",
            "case",
            "email_succeeded",
            "date_sent",
            "id",
            "mismatch",
        ]
    ].rename(
        {
            "project": "Project Name",
            "pa_number": "PA Number",
            "opportunity_id": "CRM ID",
            "recipients": "Recipients",
            "case": "Type of Email",
            "email_succeeded": "Email was Sent?",
            "mismatch": "Was there a mismatch?",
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
        engine_kwargs={"options": {"remove_timezone": True, "nan_inf_to_errors": True}},
    )

    if not emails_pdf.empty:
        emails_pdf["Email Attempt Date"] = emails_pdf[
            "Email Attempt Date"
        ].dt.tz_localize(None)

    emails_pdf.to_excel(writer, sheet_name="emails", index=False, na_rep="")

    workbook = writer.book
    worksheet = writer.sheets["emails"]
    worksheet = autofit_columns(emails_pdf, worksheet, workbook)
    worksheet = str_to_error(
        emails_pdf, worksheet, workbook, "Recipients", "[]", "No email recipients"
    )

    writer.close()

    LOGGER.info(emails_pdf)

    return create_file_download_http_response(TMP_FILE_NAME)


@csrf_exempt
@use_authentication
@tiering_users_only
def get_missing_pm_export(request):
    """Generate a file download for missing program managers or contracts manager"""

    emails_pdf = get_missing_program_contracts_manager()
    if emails_pdf.empty:
        raise PMOException("ProjectTable does not exist", status=500)

    TMP_FILE_NAME = "/tmp/tiering_missing_program.xlsx"

    # pylint: disable=abstract-class-instantiated
    writer = pd.ExcelWriter(
        TMP_FILE_NAME,
        engine="xlsxwriter",
        engine_kwargs={"options": {"remove_timezone": True, "nan_inf_to_errors": True}},
    )

    emails_pdf.to_excel(writer, sheet_name="missing", index=False, na_rep="")

    workbook = writer.book
    worksheet = writer.sheets["missing"]
    worksheet = autofit_columns(emails_pdf, worksheet, workbook)

    writer.close()

    LOGGER.info(emails_pdf)

    return create_file_download_http_response(TMP_FILE_NAME)


@job_decorator("default")
def refresh_complete_tiering_table_report_wrapper():
    """
    Callable RQ task to call generate_complete_tiering_table_report()

    Returns:
    * None

    """
    try:
        generate_complete_tiering_table_report()
    except Exception as err:
        LOGGER.error("Error in Refresh Complete Tiering Table Report:\n%s", str(err))


@csrf_exempt
@use_authentication
@tiering_users_only
def refresh_complete_tiering_table_report(request):
    """
    Schedule job refresh the complete tiering table report
    in the background.
    """

    scheduler = django_rq.get_scheduler("default")

    # Ensure that only one of these jobs is running at a time.
    # Delete older jobs.
    jobs = scheduler.get_jobs()
    for job in jobs:
        if (
            "job_name" in job.meta
            and job.meta["job_name"] == REFRESH_COMPLETE_TIERING_TABLE_REPORT_JOB_NAME
        ):
            job.delete()

    # Schedule new job to refresh complete tiering table report.
    scheduler.enqueue_in(
        timedelta(minutes=1),
        refresh_complete_tiering_table_report_wrapper,
        meta={"job_name": REFRESH_COMPLETE_TIERING_TABLE_REPORT_JOB_NAME},
    )

    return HttpResponse(status=200)


@csrf_exempt
@use_authentication
@tiering_users_only
def export_complete_project_table_plus_people(request):
    """
    Export data dump of Tiering table + Contract/Program/Finance Managers.
    """

    file_name_search = ""
    compose_project_formatted = COMPOSE_PROJECT_NAME.strip('"')
    PATH = os.path.join(BASE_DIR, TMP_DIR)

    if MODE == "prod":
        file_name_search = "tiering_complete_export_*.xlsx"
    else:
        file_name_search = f"{compose_project_formatted}_complete_export_*.xlsx"

    # Get a list of all the file paths in the specified directory that contain
    # the export name.
    file_list = glob.glob(f"{PATH}{file_name_search}")

    # At this point, there should only be one export file since old exports
    # should've been removed.
    if len(file_list) > 1:
        LOGGER.error("Error exporting data.")
        return HttpResponse("Error exporting data.", status=500)

    export_file = file_list[0]
    return create_file_download_http_response(export_file)


@csrf_exempt
@use_authentication
@tiering_users_only
def export_enterprise_tiering_table(request):
    """Export data dump of Enterprise Tiering Records."""

    compose_project_name = COMPOSE_PROJECT_NAME.strip('"')
    TMP_FILE_NAME = f"{TMP_DIR}{compose_project_name}_enterprise_tiering_export.xlsx"

    try:
        generate_enterprise_tiering_table()
    except Exception as err:
        LOGGER.error(
            "Error occurred when trying to generate enterprise tiering table: %s", err
        )
        return HttpResponse(
            f"Error exporting enteprise tiering table: {err}", status=500
        )

    return create_file_download_http_response(TMP_FILE_NAME)


@csrf_exempt
@use_authentication
@tiering_users_only
def export_summarized_project_table(request):
    """
    Generate paired down export of Tiering table for active Programs only with fewer
    columns.
    """

    compose_project_formatted = COMPOSE_PROJECT_NAME.strip('"')
    TMP_FILE_NAME = (
        f"{TMP_DIR}{compose_project_formatted}_tiering_summarized_export.xlsx"
    )

    try:
        generate_summarized_project_table()
    except Exception as err:
        LOGGER.error(
            "Error occurred when trying to generate summarized project table: %s", err
        )
        return HttpResponse(
            f"Error exporting summarized project table: {err}", status=500
        )

    return create_file_download_http_response(TMP_FILE_NAME)


@csrf_exempt
@use_authentication
@tiering_admins_only
def get_pursuit_priorities_export(request):
    """Generate download of PursuitPrioritiesHelper table."""

    ret = get_pursuit_priorities()

    # List of dictionaries
    priorities = ret["priorities"]

    # Convert to pandas df
    priorities_pdf = pd.DataFrame(priorities)[
        ["sector", "opportunity_name", "priority_level", "num_projects_updated"]
    ].rename(
        {
            "sector": "Sector",
            "opportunity_name": "Opportunity Name",
            "priority_level": "Priority Level",
            "num_projects_updated": "Num Projects Updated",
        },
        axis=1,
    )

    TMP_FILE_NAME = "/tmp/Pursuit Priority.xlsx"

    # pylint: disable=abstract-class-instantiated
    writer = pd.ExcelWriter(
        TMP_FILE_NAME,
        engine="xlsxwriter",
        engine_kwargs={"options": {"remove_timezone": True, "nan_inf_to_errors": True}},
    )

    # priorities_pdf = priorities_pdf.drop("id", axis=1)
    priorities_pdf.to_excel(writer, sheet_name="Priority List", index=False, na_rep="")

    workbook = writer.book
    worksheet = writer.sheets["Priority List"]
    worksheet = autofit_columns(priorities_pdf, worksheet, workbook)

    writer.close()

    LOGGER.info(priorities_pdf)

    return create_file_download_http_response(TMP_FILE_NAME)
