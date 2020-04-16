from datetime import datetime
from dateutil.parser import parse
import json
from functools import cmp_to_key

from django.forms.models import model_to_dict
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from reversion.models import Revision
from reversion.models import Version

from tiering.utils.tabletools import get_unique
from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.models.SummaryHelper import SummaryHelper
from score_calculator.utils.revisions import convert_revision_to_json_serializable


###################
# Helper functions
###################


def helper_get_changed_in_daterange(start_date, end_date, new_only=False):
    """ Helper for datebound queries. Returns a list of programs
        that have changed over a date range and revision lists for
        each of them.
        
        Pass in `True` for the optional paramerer `new_only` if you
        are only looking for programs created in this daterange. """
    all_revisions_in_range = Revision.objects.filter(
        date_created__range=(start_date, end_date)
    )

    # Will take the form
    # {
    #   project_name: {revisions: [a, b, c]},
    #   ...
    # }
    all_projects_in_range = {}

    for revision in all_revisions_in_range:
        project_name = Version.objects.get(id=revision.id).object.proj_description

        # Handle initialization case when we have not yet seen this project
        if project_name not in all_projects_in_range.keys():
            all_projects_in_range[project_name] = []

        # Append this revision to its project
        all_projects_in_range[project_name].append(revision)

    if new_only:
        filtered_results = {}
        for project_name in all_projects_in_range:
            # Verify that this project wasn't created before `start_date`
            is_new = True
            project = ProjectTable.objects.get(proj_description=project_name)
            all_project_versions = Version.objects.get_for_object(project)

            for version in all_project_versions:
                if version.revision.date_created < start_date:
                    is_new = False
                    break

            if is_new:
                filtered_results[project_name] = all_projects_in_range[project_name]

        return filtered_results
    else:
        return all_projects_in_range


###################
# View Endpoints
###################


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

    # results takes the form
    # {
    #   "project_name": [<Revision>, <Revision>, <Revision>],
    #   ...
    # }
    # We must transform the Revision objects into something
    # json-serializable before returning them

    results = helper_get_changed_in_daterange(start_date, end_date, new_only)

    results_serializable = {}

    for program_name in results:
        results_serializable[program_name] = [
            convert_revision_to_json_serializable(rev) for rev in results[program_name]
        ]

    return JsonResponse(data=results_serializable)
