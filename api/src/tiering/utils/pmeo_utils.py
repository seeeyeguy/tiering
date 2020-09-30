import logging
import psycopg2
import pyodbc
from tiering.models.pmeomdwh import PMEOMDWHMapping as PMM

LOGGER = logging.getLogger(__name__)


def get_finance_manager(pa_number: str) -> str:
    """
    Given a pa_number, return the name for the associated
    finance_manager(s).

    Return:
    Either an empty str if the finance_manager is not known, or an str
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
        LOGGER.debug("PMEO Exists: %s", pmeo_entry_exists)
        if pmeo_entry_exists:
            # PMEO entry
            pmeo_entry = PMM.objects.get(project_id=str(pa_number))
            LOGGER.debug("PMEO Entry: %s", pmeo_entry)
            # Finance Manager from PMEO entry
            finance_manager = pmeo_entry.finance_manager
            LOGGER.debug("Finance Manager: %s", finance_manager)
            return finance_manager

    except (Exception, psycopg2.Error) as error:
        LOGGER.error("PMEOMDWH Connection failed or entry does not exist %s", error)

    if finance_manager is None:
        finance_manager = "Not Specified"
        return finance_manager

def get_business_unit(pa_number: str) -> str:
    """
    Given a pa_number, return the business_unit associated
    with it.

    Return:
    Either an empty str if the business_unit is not known, or an str
    of the business_unit needed by the caller.
    """
    if not pa_number:
        return "Not Specified"

    # Initializing Business Unit to None
    business_unit = None

    try:
        # Tries connection to PMEOMDWH Database
        # Check if PMEO entry exists
        pmeo_entry_exists = PMM.objects.filter(project_id=str(pa_number)).exists()
        LOGGER.debug("PMEO Exists: %s", pmeo_entry_exists)
        if pmeo_entry_exists:
            # PMEO entry
            pmeo_entry = PMM.objects.get(project_id=str(pa_number))
            LOGGER.debug("PMEO Entry: %s", pmeo_entry)
            # Business Unit from PMEO entry
            business_unit = pmeo_entry.business
            LOGGER.debug("Business Unit: %s", business_unit)
            return business_unit

    except (Exception, psycopg2.Error) as error:
        LOGGER.error("PMEOMDWH Connection failed or entry does not exist %s", error)

    if business_unit is None:
        business_unit = "Not Specified"
        return business_unit