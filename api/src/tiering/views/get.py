import logging
import os

from django.views.decorators.csrf import csrf_exempt

from tiering.utils.view_decorators import json_view

LOGGER = logging.getLogger(__name__)


@csrf_exempt
@json_view(methods=["GET"])
def get_mode(request):
    """ Return MODE env var """
    LOGGER.info(f"Supplying frontend with MODE variable ({os.getenv('MODE')})")
    return {"mode": os.getenv("MODE"), "sign_in": os.getenv("USE_SIGN_IN", False)}
