import logging
import os
import random

from django.views.decorators.csrf import csrf_exempt

from tiering.utils.view_decorators import json_view

LOGGER = logging.getLogger(__name__)


@csrf_exempt
@json_view(methods=["GET"])
def get_mode(request):
    """ Return MODE env var """
    LOGGER.info(f"Supplying frontend with MODE variable ({os.getenv('MODE')})")
    return {"mode": os.getenv("MODE"), "sign_in": os.getenv("USE_SIGN_IN", False)}


@csrf_exempt
@json_view(methods=["GET"])
def get_conn_status(request):
    """ Returns random boolean for testing """
    # db_list = ["crm", "pmeomd"]
    # conn_status = {}
    # for db in db_list:
    #     status = random.choice(["Connected", "Disconnected"])
    #     conn_status[f"{db}_status"] = status
    #     LOGGER.info("%s status: %s", db, status)
    # return conn_status
    conn_status = {"crmIndicator": "Connected", "pmeomdIndicator": "Disconnected"}
    LOGGER.info("Indicators: %s", str(conn_status))
    return conn_status
