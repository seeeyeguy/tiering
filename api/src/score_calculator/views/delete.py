import json
import logging

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status
from reversion.models import Version
from reversion.models import Revision

from score_calculator.models.ProjectTable import ProjectTable
from dsa_auth.decorators import tiering_admins_only, use_authentication

LOGGER = logging.getLogger(__name__)


@csrf_exempt
@use_authentication
@tiering_admins_only
def delete_project(request):
    """ Delete a project and all its revisions """

    data = json.load(request)

    print("--- delete_project ---")
    print(data)

    project_id = data["project"]
    LOGGER.info("Delete project with id = %d", project_id)

    project = ProjectTable.objects.get(id=project_id)
    versions = Version.objects.get_for_object(project)
    LOGGER.info(" - Deleting project '%s'...", project)

    for version in versions:
        LOGGER.info(" - Deleting version '%s'...", version)
        LOGGER.info(" - Deleting revision '%s'...", version.revision)
        version.revision.delete()
        version.delete()

    project.delete()

    return HttpResponse(status=status.HTTP_200_OK)
