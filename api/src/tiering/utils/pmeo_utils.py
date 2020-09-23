import logging
import pyodbc
from tiering.models.pmeomdwh import (
    PMEOMDWHMapping as PMM,
)
from tiering.settings import DATABASES

LOGGER = logging.getLogger(__name__)


def get_finance_manager(pa_number: str) -> str:
    """
    Given a pa_number, return the name for the associated
    finance_manager(s).

    Return:
    Either an empty str if the finance_manager is not known, or a str
    of the name needed by the caller.
    """
    if not pa_number:
        return "Not Specified"

    # Initializing Finance Manager to None
    finance_manager = None
 
    try:
        # Tries connection to PMEOMDWH Database
        # Check if PMEO entry exists
        pmeo_entry_exists = PMM.objects.filter(project_id=str(pa_number)).exists()
        LOGGER.debug("PMEO Exists: ", pmeo_entry_exists)
        if pmeo_entry_exists:
            # PMEO entry
            pmeo_entry = PMM.objects.get(project_id=str(pa_number))
            LOGGER.debug("PMEO Entry: ", pmeo_entry)
            # Finance Manager from PMEO entry
            finance_manager = pmeo_entry.finance_manager
            LOGGER.debug("Finance Manager: ", finance_manager)
            return finance_manager

    except (Exception, psycopg2.Error) as error :
        LOGGER.error("PMEOMDWH Connection failed or entry does not exist", error)

    if finance_manager is None:
        finance_manager = "Not Specified"
        return finance_manager
