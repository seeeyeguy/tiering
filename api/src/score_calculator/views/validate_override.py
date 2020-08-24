import json
import os

from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt

from dsa_auth.decorators import tiering_admins_only, use_authentication
from score_calculator.models.ProjectTable import ProjectTable


@csrf_exempt
@use_authentication
@tiering_admins_only
def validate_override_password(request):
    data = json.load(request)
    password = os.getenv("TIERING_OVERRIDE_PASSWORD")

    return (
        HttpResponse(status=200)
        if password == data["password"]
        else HttpResponse(status=401)
    )

