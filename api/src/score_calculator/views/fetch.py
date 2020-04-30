import logging
import json
from functools import cmp_to_key

from django.forms.models import model_to_dict
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from reversion.models import Version

from tiering.utils.tabletools import get_unique
from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.models.SummaryHelper import SummaryHelper
from score_calculator.utils.revisions import get_revisions_for_project

LOGGER = logging.getLogger(__name__)


###################
# Helper functions
###################


def sort_tiering_options(elements):
    """ Sorts the given list of strings by their leading integer.
        Expects data like the follows:
        * 1 - Very Reasonable
        * 9 - Critical 
        * 13 - Adverse """

    def compare(el1, el2):
        if el1 and not el2:
            return 1

        if el2 and not el1:
            return -1

        if not el1 and not el2:
            return -1

        num_1 = int(el1.split()[0])
        num_2 = int(el2.split()[0])

        if num_1 < num_2:
            return -1
        elif num_1 > num_2:
            return 1
        else:
            return 0

    return sorted(elements, key=cmp_to_key(compare))


###################
# View Endpoints
###################


@csrf_exempt
def fetch_project_data(request):
    """ Get a single project, either by name (latest version) 
        or by version_id (specified version) """
    data = json.load(request)

    if "version_id" in data:
        LOGGER.info(f"Load project version: {data['version_id']}")
        version = Version.objects.get(id=data["version_id"])

        ret = version.field_dict
        ret["version_id"] = version.id

        return JsonResponse(data=ret)
    else:
        project_name = data["project_name"]
        LOGGER.info(f"Load project: {data['project_name']}")
        try:
            row = ProjectTable.objects.get(proj_description=project_name)
            ret = model_to_dict(row)

            # Add datetime data ommitted by Django's model_to_dict
            ret["last_edited_at"] = row.last_edited_at

            # Add this version ID for URL bar persistence
            # & feature completeness

            # .first() actually means first in the results, which should
            # be the most recent copy. Not super intuitive, I know.
            version = Version.objects.get_for_object(row).first()

            ret["version_id"] = version.id

            return JsonResponse(data=ret)
        except ProjectTable.DoesNotExist:
            return JsonResponse(data={})


@csrf_exempt
def search_projects(request):
    """ Searches for projects that match given input using AND filter 
				behavior. Assumes desired search type is String Contains """

    data = json.load(request)
    LOGGER.info(f"Search projects, query: {data}")
    # Start with everything
    projects = ProjectTable.objects.order_by("proj_description")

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
        project_dict["version_id"] = version.id

        ret.append(project_dict)

        if len(ret) == 100:
            break

    return JsonResponse(data={"projects": ret, "nResults": n_results})


@csrf_exempt
def get_dropdowns(request):
    """ Returns a JSON repr of various dropdown lists used on the front end """
    return JsonResponse(
        {
            "projects": get_unique(ProjectTable, "proj_description"),
            "contract_types": sort_tiering_options(
                get_unique(SummaryHelper, "contract_type")
            ),
            "customers": sort_tiering_options(get_unique(SummaryHelper, "customer")),
            "schedules": sort_tiering_options(get_unique(SummaryHelper, "schedule")),
            "technicals": sort_tiering_options(get_unique(SummaryHelper, "technical")),
            "dependencies": sort_tiering_options(
                get_unique(SummaryHelper, "dependency")
            ),
            "subkscs": sort_tiering_options(
                get_unique(SummaryHelper, "sub_k_suppply_chain")
            ),
            "mrs": sort_tiering_options(
                get_unique(SummaryHelper, "management_reserve")
            ),
            "strategics": sort_tiering_options(get_unique(SummaryHelper, "strategic")),
        }
    )


@csrf_exempt
def fetch_revision_list(request):
    """ Get a list of revisions for a specific project """
    project_name = json.load(request)["project_name"]

    project = ProjectTable.objects.get(proj_description=project_name)

    return JsonResponse(data=get_revisions_for_project(project), safe=False)
