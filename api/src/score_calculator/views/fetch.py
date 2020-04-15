import json
from functools import cmp_to_key

from django.forms.models import model_to_dict
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from reversion.models import Version

from tiering.utils.tabletools import get_unique
from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.models.SummaryHelper import SummaryHelper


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
        or by revision_id (specified revision) """
    data = json.load(request)
    project_name = data["project_name"]

    if "revision_id" in data:
        revision = Version.objects.get(id=data["revision_id"])
        project = revision.object

        ret = model_to_dict(project)

        # Add datetime data ommitted by Django's model_to_dict
        ret["last_edited_at"] = project.last_edited_at

        return JsonResponse(data=ret)

    else:
        try:
            row = ProjectTable.objects.get(proj_description=project_name)
            ret = model_to_dict(row)

            # Add datetime data ommitted by Django's model_to_dict
            ret["last_edited_at"] = row.last_edited_at

            return JsonResponse(data=ret)
        except ProjectTable.DoesNotExist:
            return JsonResponse(data={})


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
    revisions = Version.objects.get_for_object(project)

    version_list = [
        {"id": rev.id, "comment": rev.revision.comment} for rev in revisions
    ]

    return JsonResponse(data=version_list, safe=False)
