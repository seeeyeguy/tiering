from django.db.utils import OperationalError, ConnectionDoesNotExist
from score_calculator.models.ProjectTable import LOGGER

# Removing CRM temporarily because it is guaranteed to fail after updating to Django 4.
# from tiering.models.crm import CRM
from tiering.models.pmeomdwh import PMEOMDWHMapping as PMEO

# Names of the connections
PMEO_CONN = "PMEO"
CRM_CONN = "CRM"

# Dictionary mapping the name of the external source
# connection to the appropriate model.
# Removing CRM temporarily because it is guaranteed to fail after updating to Django 4
# until the FDW view is updated to Oracle 19.
# EXTERNAL_SOURCES = {PMEO_CONN: PMEO, CRM_CONN: CRM}
EXTERNAL_SOURCES = {PMEO_CONN: PMEO}

# Status conditions for the conditions
OK_STATUS = "OK"
FAILED_STATUS = "FAILED"


def get_connections_status():
    """
    Returns a list containing the external sources
    that Tiering failed to connect to if any are found.

    Accepts:
    * None

    Returns:
    * connections: A dictionary containing objects that detail the status
                    of a connection and the error that ocurred during the connection
                    attempt if the connection failed.
    """
    LOGGER.info("Querying external sources to detect connection failures.")

    # Will hold objects detailing status of the connection to the external source
    # as well as the error that occurred while attempting to connect.
    connections = {
        PMEO_CONN: {"status": OK_STATUS, "error": ""},
        CRM_CONN: {"status": OK_STATUS, "error": ""},
    }

    # Will query the following external sources:
    # PMEO and CRM.

    for CONNECTION, EXTERNAL_MODEL in EXTERNAL_SOURCES.items():

        try:

            LOGGER.info("Querying %s", CONNECTION)
            EXTERNAL_MODEL.objects.all().first()
            LOGGER.info("%s query was successful.", CONNECTION)

        except (OperationalError, ConnectionDoesNotExist, Exception) as exc:

            LOGGER.error(
                "Failed to connect to %s. This is the error: %s", CONNECTION, exc
            )
            connections[CONNECTION]["status"] = FAILED_STATUS
            connections[CONNECTION]["error"] = str(exc)

    return connections
