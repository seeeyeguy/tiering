import json
import os

from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt

from score_calculator.models.ProjectTable import ProjectTable


@csrf_exempt
def validate_override_password(request):
    data = json.load(request)
    password = os.getenv("TIERING_OVERRIDE_PASSWORD")

    return (
        HttpResponse(status=200)
        if password == data["password"]
        else HttpResponse(status=401)
    )

