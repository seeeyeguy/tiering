import json
import os

from django.views.decorators.csrf import csrf_exempt

from tiering.utils.view_decorators import json_view


@csrf_exempt
@json_view(methods=["GET"])
def get_mode(request):
    """ Return MODE env var """
    print("GETTING MODE!")
    return {"mode": os.getenv("MODE")}