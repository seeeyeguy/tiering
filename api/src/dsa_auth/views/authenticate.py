import logging
import json
from functools import cmp_to_key

from django.forms.models import model_to_dict
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from reversion.models import Version


LOGGER = logging.getLogger(__name__)


###################
# View Endpoints
###################


@csrf_exempt
def fetch_project_data(request):
    """ Get a single project, either by name (latest version)
        or by version_id (specified version) """
    data = json.load(request)
    LOGGER.info(f"Request data: {data}")

    return HttpResponse(status=500)
