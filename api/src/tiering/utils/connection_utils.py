from django.db.utils import OperationalError, ConnectionDoesNotExist
from score_calculator.models.ProjectTable import LOGGER
from tiering.models.crm import CRM
from tiering.models.pmeomdwh import PMEOMDWHMapping as PMEO
from tiering.models.gcsdwh import ProgramManagerMapping as GCSDWH_PMM

# Names of the connections
PMEO_CONN = "PMEO"
CRM_CONN = "CRM"
GCSDWH_CONN = "GCSDWH"

# Dictionary mapping the name of the external source
# connection to the appropriate model.
EXTERNAL_SOURCES = {PMEO_CONN: PMEO, CRM_CONN: CRM, GCSDWH_CONN: GCSDWH_PMM}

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

    # Will hold objects detailing statuso of the connection to the
    # external source  as well as the error that occurred during the
    connections = {
        PMEO_CONN: {"status": OK_STATUS, "error": ""},
        CRM_CONN: {"status": OK_STATUS, "error": ""},
        GCSDWH_CONN: {"status": OK_STATUS, "error": ""},
    }

    # Will query the following external sources:
    # PMEO, CRM and GCSDWH.

    for CONNECTION, EXTERNAL_MODEL in EXTERNAL_SOURCES.items():

        try:

            LOGGER.info("Querying %s", CONNECTION)
            EXTERNAL_MODEL.objects.all().first()
            # raise Exception(f"{CONNECTION} failed")
            LOGGER.info("%s query was successful.", CONNECTION)

        except (OperationalError, ConnectionDoesNotExist, Exception) as exc:

            LOGGER.error(
                "Failed to connect to %s. This is the error: %s", CONNECTION, exc
            )
            connections[CONNECTION]["status"] = FAILED_STATUS
            connections[CONNECTION]["error"] = str(exc)

    return connections
