import json

from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status
import reversion

from score_calculator.models.ProjectTable import ProjectTable, SOURCE_USER_ENTERED


@csrf_exempt
def create_partial_project(request):
    """ Creates a partial row in Tiering Project Table
        Restraints/Data Validation:
            * There is none
     """

    data = json.load(request)

    # Delete stuff we don't want
    if "project" in data:
        del data["project"]

    if "id" in data:
        del data["id"]

    # Just dump the data into a ProjectTable instance and save
    new_project = ProjectTable(**data)

    try:
        new_project.save()
        return HttpResponse(status=status.HTTP_200_OK)
    except Exception as e:
        return HttpResponse(str(e), status=status.HTTP_500_INTERNAL_SERVER_ERROR)
