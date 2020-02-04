import json

from django.forms.models import model_to_dict
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from score_calculator.models.ProjectTable import ProjectTable


@csrf_exempt
def fetch_project_data(request):
    project_name = request.POST.get("project_name", None)

    try:
        row = ProjectTable.objects.get(proj_description=project_name)

        return JsonResponse(data=model_to_dict(row))
    except ProjectTable.DoesNotExist:
        return JsonResponse(data={})
