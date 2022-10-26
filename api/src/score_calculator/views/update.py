import json
import logging

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.forms.models import model_to_dict
from rest_framework import status
import reversion

from dsa_auth.decorators import (
    tiering_users_only,
    tiering_admins_only,
    use_authentication,
)
from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.tiering_calculation import save_project
from tiering.controllers.job_queue import enqueue_job
from tiering.utils.model_utils import update_model_from_dict

LOGGER = logging.getLogger(__name__)


@csrf_exempt
@use_authentication
@tiering_users_only
def mark_project_inactive(request):
    """Toggle a project to inactive state."""
    data = json.load(request)
    project_id = data["project"]
    user = data["user"]

    project = ProjectTable.objects.get(id=project_id)

    if project.is_active:
        project.is_active = False
        project.last_edited_by = user
        with reversion.create_revision():
            project.save()
            enqueue_job(project.id)
            reversion.set_comment(
                "%s (%s)" % (project.last_edited_at, project.last_edited_by)
            )

        project_as_dict = model_to_dict(project)
        # Add datetime data ommitted by Django's model_to_dict
        project_as_dict["last_edited_at"] = project.last_edited_at

        return JsonResponse(data=project_as_dict, status=status.HTTP_200_OK)

    return HttpResponse(
        "%s is already inactive!" % project_id, status=status.HTTP_400_BAD_REQUEST
    )


@csrf_exempt
@use_authentication
@tiering_admins_only
def save_override_tier(request):
    """
    View to save proposed tier, proposed tier justification and override tier fields.
    """
    try:
        data = json.load(request)
        project_id = data["project_id"]

        # Get if project already exists
        project = ProjectTable.objects.get(id=project_id)

        update_model_from_dict(project, data, commit=False, update_certain_fields=True)

        save_project(project, save_as_new=False)

        return JsonResponse(data, status=200, safe=False)

    except ProjectTable.DoesNotExist as err:
        LOGGER.error(
            "The following error: %s ocurred when trying to save override fields.", err
        )
        return JsonResponse(err, status=400, safe=False)
