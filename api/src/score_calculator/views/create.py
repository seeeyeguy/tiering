import json
import logging

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status
import reversion

from score_calculator.models.ProjectTable import ProjectTable, SOURCE_USER_ENTERED

LOGGER = logging.getLogger(__name__)


@csrf_exempt
def create_partial_project(request):
    """ Creates a partial row in Tiering Project Table
        Restraints/Data Validation:
            * There is none
     """

    data = json.load(request)

    LOGGER.info("Create new project from data:")
    LOGGER.info(data)

    # Delete stuff we don't want
    if "project" in data:
        del data["project"]

    if "id" in data:
        del data["id"]

    # Just dump the data into a ProjectTable instance and save
    new_project = ProjectTable(**data)
    new_project.is_active = True
    new_project.original_source = SOURCE_USER_ENTERED

    try:
        with reversion.create_revision():
            new_project.save(force_insert=True)

            reversion.set_comment("Initial creation of Project")

        return JsonResponse({"id": new_project.id}, status=status.HTTP_200_OK)
    except Exception as e:
        LOGGER.exception(e)
        return HttpResponse(str(e), status=status.HTTP_500_INTERNAL_SERVER_ERROR)
