from dateutil.parser import parse
import json
import logging

from django.forms.models import model_to_dict
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from reversion.models import Revision
from reversion.models import Version

from dsa_auth.decorators import tiering_users_only, use_authentication
from tiering.utils.tabletools import get_unique
from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.models.SummaryHelper import SummaryHelper
from score_calculator.models.ProposalSummaryHelper import ProposalSummaryHelper
from score_calculator.utils.revisions import (
    convert_revision_to_json_serializable,
    query_changes_in_daterange,
)
from tiering.models.EmailLog import EmailLog
from tiering.settings import TZ_INFO

LOGGER = logging.getLogger(__name__)


@csrf_exempt
@use_authentication
@tiering_users_only
def get_changed_in_daterange(request):
    """ Get programs which have changed over the specified date range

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

    new_only = False
    source = "ALL"

    if "new_only" in data and data["new_only"]:
        new_only = True

    if "source" in data and data["source"]:
        source = data["source"]

    LOGGER.info(
        "Get changes in date range:\n  - [%s --> %s] \n  - [new only = %s] , [source = %s]",
        start_date,
        end_date,
        new_only,
        source,
    )

    # results takes the form
    # {
    #   "proj_description": [<Revision>, <Revision>, <Revision>],
    #   ...
    # }
    # We must transform the Revision objects into something
    # json-serializable before returning them

    results = query_changes_in_daterange(start_date, end_date, new_only, source)

    results_serializable = {}

    for program_name in results:
        results_serializable[program_name] = [
            convert_revision_to_json_serializable(rev) for rev in results[program_name]
        ]

    return JsonResponse(data=results_serializable)


@csrf_exempt
@use_authentication
@tiering_users_only
def diff_versions(request):
    """ Given two versions of the same Project, version_1 and version_2,
        generate a list of columns which have been changed.

        Used to inform the side-by-side diff UI what to highlight. """

    data = json.load(request)
    version_1 = data["version_1"]
    version_2 = data["version_2"]
    LOGGER.info(f"Want diff between versions {version_1} and {version_2}...")

    dict_1 = Version.objects.get(id=version_1).field_dict
    dict_2 = Version.objects.get(id=version_2).field_dict

    LOGGER.info(
        "Generating diff between %s [%d] and %s [%d]...",
        dict_1["proj_description"],
        version_1,
        dict_2["proj_description"],
        version_2,
    )

    # Verify we're comparing two versions of the _same_ project
    if dict_1["proj_description"] == dict_2["proj_description"]:
        LOGGER.info(
            "%s and %s are same project, proceeding with diff",
            dict_1["proj_description"],
            dict_2["proj_description"],
        )
    else:
        LOGGER.warning(
            "%s and %s are not the same project!\n - Returning error, status 400",
            dict_1["proj_description"],
            dict_2["proj_description"],
        )
        return HttpResponse("Cannot diff two different projects!", status=400)

    diff_keys = []
    for key in dict_1:
        if dict_1[key] != dict_2[key]:
            diff_keys.append(key)

    return JsonResponse(data={"diff_keys": diff_keys})


@csrf_exempt
@use_authentication
@tiering_users_only
def search_projects(request):
    """ Searches for projects that match given input using AND filter
        behavior. Assumes desired search type is String Contains """

    data = json.load(request)
    LOGGER.info(f"Search projects, query: {data}")
    # Start with everything
    projects = ProjectTable.objects.order_by("-last_edited_at")

    # Filter by all given parameters
    if "pa_number" in data:
        projects = projects.filter(pa_number__contains=data["pa_number"])
        LOGGER.info(f"Filtered by PA, # results: {len(projects)}")

    if "proj_description" in data:
        projects = projects.filter(proj_description__contains=data["proj_description"])
        LOGGER.info(f"Filtered by Name, # results: {len(projects)}")

    if "calculated_tier" in data:
        projects = projects.filter(calculated_tier__contains=data["calculated_tier"])
        LOGGER.info(f"Filtered by Calc'd Tier, # results: {len(projects)}")

    if "final_tier" in data:
        projects = projects.filter(final_tier__contains=data["final_tier"])
        LOGGER.info(f"Filtered by Final Tier, # results: {len(projects)}")

    if "last_edited_by" in data:
        projects = projects.filter(last_edited_by__contains=data["last_edited_by"])
        LOGGER.info(f"Filtered by Last Editor, # results: {len(projects)}")

    # Convert to JSON serializable format
    ret = []
    n_results = len(projects)

    for project in projects:
        project_dict = model_to_dict(project)
        project_dict["last_edited_at"] = project.last_edited_at

        version = Version.objects.get_for_object(project).first()

        if version:
            project_dict["version_id"] = version.id

        ret.append(project_dict)

        if len(ret) == 100:
            break

    return JsonResponse(data={"projects": ret, "nResults": n_results})


@csrf_exempt
@use_authentication
@tiering_users_only
def search_email_log(request):
    """ Searches email log according to supplied filter parameters """

    data = json.load(request)
    LOGGER.info("Search emails, query: %s", data)

    start_date = parse(data["startDate"], tzinfos=TZ_INFO)
    end_date = parse(data["endDate"], tzinfos=TZ_INFO)

    # Start with everything in date range
    emails = EmailLog.objects.filter(date_sent__range=(start_date, end_date)).order_by(
        "-date_sent"
    )

    # Filter by all given parameters
    if "paNumber" in data:
        emails = emails.filter(pa_number__contains=data["paNumber"])

    if "projectName" in data:
        emails = emails.filter(project__proj_description__contains=data["projectName"])

    if "emailType" in data and data["emailType"] != "All":
        emailType = {
            "New from PIM": "ingest",
            "User Edit": "update",
            "Request for Annual Update": "request_update",
        }[data["emailType"]]
        emails = emails.filter(case=emailType)

    if "recipients" in data:
        emails = emails.filter(recipients__contains=data["recipients"])

    if "result" in data and data["result"] != "All":
        result = True if data["result"] == "Only Successes" else False
        emails = emails.filter(email_succeeded=result)

    # Convert to JSON serializable format
    ret = []
    n_results = len(emails)

    LOGGER.info("Filtered, # results: %d", n_results)

    for email in emails:
        email_dict = model_to_dict(email)
        email_dict["date_sent"] = email.date_sent
        email_dict["project"] = email.project.proj_description

        ret.append(email_dict)

        if len(ret) == 100:
            break

    return JsonResponse(data={"emails": ret, "nResults": n_results})

