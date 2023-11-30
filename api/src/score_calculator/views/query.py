import json
import logging

from django.forms.models import model_to_dict
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt

from dateutil.parser import parse


from reversion.models import Version

from dsa_auth.decorators import tiering_users_only, use_authentication
from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.revisions import (
    convert_version_to_json_serializable,
    query_changes_in_daterange,
)
from score_calculator.utils.query import filter_email_log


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
        (
            "Get changes in date range:\n  - [%s --> %s]"
            "\n  - [new only = %s] , [source = %s]"
        ),
        start_date,
        end_date,
        new_only,
        source,
    )

    # results takes the form
    # {
    #   "proj_description": [<Version>, <Version>, <Version>],
    #   ...
    # }
    # We must transform the Version objects into something
    # json-serializable before returning them

    results = query_changes_in_daterange(start_date, end_date, new_only, source)

    results_serializable = {}

    for program_name in results:
        results_serializable[program_name] = [
            convert_version_to_json_serializable(rev) for rev in results[program_name]
        ]

    return JsonResponse(data=results_serializable)


@csrf_exempt
@use_authentication
@tiering_users_only
def diff_versions(request):
    """Given two versions of the same Project, version_1 and version_2,
    generate a list of columns which have been changed.

    Used to inform the side-by-side diff UI what to highlight."""

    data = json.load(request)
    version_1 = data["version_1"]
    version_2 = data["version_2"]
    LOGGER.info("Want diff between versions %d and %d...", version_1, version_2)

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
    if dict_1["id"] == dict_2["id"]:
        LOGGER.info(
            "%s and %s are same project, proceeding with diff",
            dict_1["proj_description"],
            dict_2["proj_description"],
        )
    else:
        LOGGER.warning(
            """[%s, id: %s] and [%s, id: %s] are not the same project!
            \n - Returning error, status 400""",
            dict_1["proj_description"],
            dict_1["id"],
            dict_2["proj_description"],
            dict_2["id"],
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
# pylint: disable=too-many-branches
def search_projects(request):
    """Searches for projects that match given input using AND filter
    behavior. Assumes desired search type is String Contains"""

    data = json.load(request)
    query = data["query"]
    only_show_active = data["only_show_active"]
    LOGGER.info("Search projects, query: %s", str(query))
    # Start with everything
    projects = ProjectTable.objects.order_by("-last_edited_at")

    # Manager fields
    manager_fields = [
        "finance_manager",
        "contracts_manager",
        "program_manager",
        "bd_manager",
    ]

    # Filter by all given parameters
    if "pa_number" in query:
        projects = projects.filter(pa_number__contains=query["pa_number"])
        LOGGER.info("Filtered by PA, # results: %d", len(projects))

    if "proj_description" in query:
        projects = projects.filter(proj_description__contains=query["proj_description"])
        LOGGER.info("Filtered by Name, # results: %d", len(projects))

    if "opportunity_id" in query:
        projects = projects.filter(opportunity_id__contains=query["opportunity_id"])
        LOGGER.info("Filtered by CRM ID, # results: %d", len(projects))

    if "calculated_tier" in query:
        projects = projects.filter(calculated_tier__contains=query["calculated_tier"])
        LOGGER.info("Filtered by Calc'd Tier, # results: %d", len(projects))

    if "final_tier" in query:
        projects = projects.filter(final_tier__contains=query["final_tier"])
        LOGGER.info("Filtered by Final Tier, # results: %d", len(projects))

    if "last_edited_by" in query:
        projects = projects.filter(last_edited_by__contains=query["last_edited_by"])
        LOGGER.info("Filtered by Last Editor, # results: %d", len(projects))

    if "mp" in query:
        projects = projects.filter(mp__contains=query["mp"])
        LOGGER.info("Filtered by Major Program, # results: %d", len(projects))

    for manager in manager_fields:
        if manager in query:
            projects = search_projects_by_manager(manager, query, projects)

    if only_show_active:
        projects = projects.filter(is_active=True)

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
def search_projects_by_manager(manager, data, projects):
    """Searches for projects filtered by manager fields."""

    # Filter by all given parameters
    if manager == "finance_manager":
        projects = projects.filter(finance_manager__contains=data["finance_manager"])
        LOGGER.info("Filtered by Finance Manager, # results: %d", len(projects))

    elif manager == "program_manager":
        projects = projects.filter(program_manager__contains=data["program_manager"])
        LOGGER.info("Filtered by Program Manager, # results: %d", len(projects))

    elif manager == "contracts_manager":
        projects = projects.filter(
            contracts_manager__contains=data["contracts_manager"]
        )
        LOGGER.info("Filtered by Contracts Manager, # results: %d", len(projects))

    elif manager == "bd_manager":
        projects = projects.filter(bd_manager__contains=data["bd_manager"])
        LOGGER.info("Filtered by BD Manager, # results: %d", len(projects))

    return projects


@csrf_exempt
@use_authentication
@tiering_users_only
def search_email_log(request):
    """Searches email log according to supplied filter parameters"""

    data = json.load(request)
    LOGGER.info("Search emails, query: %s", data)

    return JsonResponse(filter_email_log(data, 100))
