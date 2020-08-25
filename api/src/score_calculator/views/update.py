import json

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.forms.models import model_to_dict
from rest_framework import status
import reversion

from dsa_auth.decorators import tiering_users_only, use_authentication
from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.notification import send_email
from tiering.controllers.job_queue import enqueue_job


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
    else:
        return HttpResponse(
            "%s is already inactive!" % project_id, status=status.HTTP_400_BAD_REQUEST
        )

