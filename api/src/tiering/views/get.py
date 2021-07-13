import logging
import os

from django.views.decorators.csrf import csrf_exempt

from tiering.utils.connection_utils import (
    get_connections_status,
    PMEO_CONN,
    CRM_CONN,
    GCSDWH_CONN,
    OK_STATUS,
)
from tiering.utils.pmo_exception import PMOException
from tiering.utils.view_decorators import json_view

LOGGER = logging.getLogger(__name__)


@csrf_exempt
@json_view(methods=["GET"])
def get_mode(request):
    """ Return MODE env var """
    LOGGER.info("Supplying frontend with MODE variable (%s)" % str(os.getenv('MODE')))
    # pylint: disable=invalid-envvar-default
    return {"mode": os.getenv("MODE"), "sign_in": os.getenv("USE_SIGN_IN", False)}


@csrf_exempt
@json_view(methods=["GET"])
def get_conn_status(request):
    """ Returns random boolean for testing """

    def convert_status(status):
        """ Outputs 'Connected' or 'Disconnected' """
        return "Connected" if (status == OK_STATUS) else "Disconnected"

    conn_status = {}

    # Get connection status/error results. Map to indicator values.
    connections = get_connections_status()
    conn_map = {"crm": CRM_CONN, "pmeomd": PMEO_CONN, "gcsdwh": GCSDWH_CONN}

    try:

        # For each connection, get the status and error as attrib/value pairs.
        # Example: conn_status = {
        #   "crmIndicator": "Connected", "crmError": "", ...
        # }
        for indicator, conn in conn_map.items():

            # Connected/Disconnected indicator
            ind_attrib = f"{indicator}Indicator"
            conn_status[ind_attrib] = convert_status(connections[conn]["status"])

            # Connectivity error message
            err_attrib = f"{indicator}Error"
            conn_status[err_attrib] = connections[conn]["error"]

            LOGGER.info("Indicators: %s", str(conn_status))

    except (KeyError, Exception) as e:

        LOGGER.exception("Connection Status Construction Failed: %s" % str(e))
        raise PMOException(
            "Connection Status Construction Failed: %s" % str(e),
            500,
        )

    return conn_status
