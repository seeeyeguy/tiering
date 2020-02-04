from functools import cmp_to_key

from django.http import HttpResponse
from django.template import loader
from django.shortcuts import render

from tiering.utils.tabletools import get_unique
from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.models.SummaryHelper import SummaryHelper


def list_exclude(items: list, items_to_exclude: list):
    return [item for item in items if item not in items_to_exclude]


def sort_tiering_options(elements):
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


def index(request):
    context = {
        "projects": get_unique(ProjectTable, "proj_description"),
        "project_types": get_unique(ProjectTable, "project_type"),
        "sectors": get_unique(ProjectTable, "sector"),
        "segments": get_unique(ProjectTable, "segment"),
        "contract_types": sort_tiering_options(
            get_unique(SummaryHelper, "contract_type")
        ),
        "customers": sort_tiering_options(get_unique(SummaryHelper, "customer")),
        "schedules": sort_tiering_options(get_unique(SummaryHelper, "schedule")),
        "technicals": sort_tiering_options(
            list_exclude(get_unique(SummaryHelper, "technical"), ["7.19545"])
        ),
        "dependencies": sort_tiering_options(
            list_exclude(get_unique(SummaryHelper, "dependency"), ["2"])
        ),
        "subkscs": sort_tiering_options(
            get_unique(SummaryHelper, "sub_k_suppply_chain")
        ),
        "mrs": sort_tiering_options(get_unique(SummaryHelper, "management_reserve")),
        "strategics": sort_tiering_options(get_unique(SummaryHelper, "strategic")),
        "divisions": get_unique(ProjectTable, "division"),
    }
    return render(request, "../templates/tiering.html", context)
