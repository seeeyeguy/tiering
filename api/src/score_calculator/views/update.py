from datetime import datetime
import json
import os

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status
from django.forms.models import model_to_dict
import reversion

from score_calculator.models.ProjectTable import ProjectTable


@csrf_exempt
def mark_project_inactive(request):
    project_name = json.load(request)["project"]
    project = ProjectTable.objects.get(proj_description=project_name)

    if project.is_active:
        project.is_active = False
        with reversion.create_revision():
            project.save()

            reversion.set_comment(
                "%s (%s)"
                % (project.last_edited_at, project.last_edited_by)
            )

        project_as_dict = model_to_dict(project)
        # Add datetime data ommitted by Django's model_to_dict
        project_as_dict["last_edited_at"] = project.last_edited_at


        return JsonResponse(data=project_as_dict, status=status.HTTP_200_OK)
    else:
        return HttpResponse(
            "%s is already inactive!" % project_name, status=status.HTTP_400_BAD_REQUEST
        )
