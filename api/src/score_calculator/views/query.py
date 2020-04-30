from datetime import datetime
from dateutil.parser import parse
from functools import cmp_to_key
import json
import logging

from django.forms.models import model_to_dict
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from reversion.models import Revision
from reversion.models import Version

from tiering.utils.tabletools import get_unique
from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.models.SummaryHelper import SummaryHelper
from score_calculator.utils.revisions import (
    convert_revision_to_json_serializable,
    query_changes_in_daterange,
)

LOGGER = logging.getLogger(__name__)


@csrf_exempt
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
    if "new_only" in data and data["new_only"]:
        new_only = True

    LOGGER.info(
        "Get changes in date range:\n  - [%s --> %s] \n  - [new only = %s]",
        start_date,
        end_date,
        new_only,
    )

    # results takes the form
    # {
    #   "project_name": [<Revision>, <Revision>, <Revision>],
    #   ...
    # }
    # We must transform the Revision objects into something
    # json-serializable before returning them

    results = query_changes_in_daterange(start_date, end_date, new_only)

    results_serializable = {}

    for program_name in results:
        results_serializable[program_name] = [
            convert_revision_to_json_serializable(rev) for rev in results[program_name]
        ]

    return JsonResponse(data=results_serializable)


@csrf_exempt
def diff_versions(request):
    """ Given two versions of the same Project, version_1 and version_2, 
        generate a list of columns which have been changed. 
        
        Used to inform the side-by-side diff UI what to highlight. """

    data = json.load(request)
    version_1 = data["version_1"]
    version_2 = data["version_2"]

    dict_1 = Version.objects.get(id=version_1).field_dict
    dict_2 = Version.objects.get(id=version_2).field_dict

    # Verify we're comparing two versions of the _same_ project
    if dict_1["proj_description"] != dict_2["proj_description"]:
        return HttpResponse("Cannot diff two different projects!", 400)

    diff_keys = []
    for key in dict_1:
        if dict_1[key] != dict_2[key]:
            diff_keys.append(key)

    return JsonResponse(data={"diff_keys": diff_keys})
