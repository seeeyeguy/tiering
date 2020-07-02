import json
from os import getenv

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.forms.models import model_to_dict
from rest_framework import status
import reversion

from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.notification import send_email


@csrf_exempt
def mark_project_inactive(request):
    """Toggle a project to inactive state."""
    project_id = json.load(request)["project"]
    project = ProjectTable.objects.get(id=project_id)

    if project.is_active:
        project.is_active = False
        with reversion.create_revision():
            project.save()
            ENV = getenv("ENV")
            MODE = getenv("MODE", "dev")
            if MODE == "prod" and ENV != "test":
                send_email(project)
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
