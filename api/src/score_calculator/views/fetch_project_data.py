import json

from django.forms.models import model_to_dict
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from score_calculator.models.ProjectTable import ProjectTable


@csrf_exempt
def fetch_project_data(request):
    project_name = json.load(request)["project_name"]
    print("Getting data for [%s]" % project_name)

    try:
        row = ProjectTable.objects.get(proj_description=project_name)

        return JsonResponse(data=model_to_dict(row))
    except ProjectTable.DoesNotExist:
        return JsonResponse(data={})
