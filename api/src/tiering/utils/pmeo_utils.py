import logging
import psycopg2
from tiering.models.pmeomdwh import PMEOMDWHMapping as PMM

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
        LOGGER.debug("PMEO Exists: %s", pmeo_entry_exists)
        if pmeo_entry_exists:
            # PMEO entry
            pmeo_entry = PMM.objects.filter(project_id=str(pa_number))[0]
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


def get_start_date(pa_number: str) -> str:
    """
    Given a pa_number, return the start date
    associated with it.

    Return:
    Either an empty str if the start date is not known,
    or the start date.
    """
    if not pa_number:
        return "Not Specified"

    # Initializing Start date to None
    start_date = None

    try:
        # Tries connection to PMEOMDWH Database
        # Check if PMEO entry exists
        pmeo_entry_exists = PMM.objects.filter(project_id=str(pa_number)).exists()
        LOGGER.debug("PMEO Exists: %s", pmeo_entry_exists)
        if pmeo_entry_exists:
            # PMEO entry
            pmeo_entry = PMM.objects.filter(project_id=str(pa_number))[0]
            LOGGER.debug("PMEO Entry: %s", pmeo_entry)
            # Start date from PMEO entry
            start_date = pmeo_entry.start_dt

            if start_date is not None:
                start_date = start_date.strftime("%m/%d/%Y")
                LOGGER.debug("Start Date: %s", start_date)

            return start_date

    except (Exception, psycopg2.Error) as error:
        LOGGER.error("PMEOMDWH Connection failed or entry does not exist %s", error)

    if start_date is None:
        start_date = "Not Specified"
    return start_date


def get_end_date(pa_number: str) -> str:
    """
    Given a pa_number, return the end date
    associated with it.

    Return:
    Either an empty str if the end date is not known,
    or the end date.
    """
    if not pa_number:
        return "Not Specified"

    # Initializing End date to None
    end_date = None

    try:
        # Tries connection to PMEOMDWH Database
        # Check if PMEO entry exists
        pmeo_entry_exists = PMM.objects.filter(project_id=str(pa_number)).exists()
        LOGGER.debug("PMEO Exists: %s", pmeo_entry_exists)
        if pmeo_entry_exists:
            # PMEO entry
            pmeo_entry = PMM.objects.filter(project_id=str(pa_number))[0]
            LOGGER.debug("PMEO Entry: %s", pmeo_entry)
            # End date from PMEO entry
            end_date = pmeo_entry.end_dt

            if end_date is not None:
                end_date = end_date.strftime("%m/%d/%Y")
                LOGGER.debug("End Date: %s", end_date)

            return end_date

    except (Exception, psycopg2.Error) as error:
        LOGGER.error("PMEOMDWH Connection failed or entry does not exist %s", error)

    if end_date is None:
        end_date = "Not Specified"
    return end_date


def get_contract_value(pa_number: str) -> str:
    """
    Given a pa_number, return the contract value
    associated with it.

    Return:
    Either an empty str if the contract value is not known,
    or str of the contract value.
    """
    if not pa_number:
        return "Not Specified"

    # Initializing contract_value to None
    contract_value = None

    try:
        # Tries connection to PMEOMDWH Database
        # Check if PMEO entry exists
        pmeo_entry_exists = PMM.objects.filter(project_id=str(pa_number)).exists()
        LOGGER.debug("PMEO Exists: %s", pmeo_entry_exists)
        if pmeo_entry_exists:
            # PMEO entry
            pmeo_entry = PMM.objects.filter(project_id=str(pa_number))[0]
            LOGGER.debug("PMEO Entry: %s", pmeo_entry)
            # Contract value from PMEO entry
            contract_value = pmeo_entry.contract_value
            LOGGER.debug("Contract Value: %s", contract_value)
            return contract_value

    except (Exception, psycopg2.Error) as error:
        LOGGER.error("PMEOMDWH Connection failed or entry does not exist %s", error)

    if contract_value is None:
        contract_value = "Not Specified"
    return contract_value


def get_business_unit(pa_number: str) -> str:
    """
    Given a pa_number, return the business_unit associated
    with it.

    Return:
    Either an empty str if the business_unit is not known, or a str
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
            pmeo_entry = PMM.objects.filter(project_id=str(pa_number))[0]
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


def get_pmeo_data(pa_number: str) -> str:
    """
    Given a pa_number, return the pmeo_data associated
    with it.

    Return:
    Either an empty str if no connection to PMEO is established, or a str
    of the fields needed by the caller.
    """

    result = dict()
    result["finance_mgr"] = "Not Specified"
    result["start_dt"] = "Not Specified"
    result["end_dt"] = "Not Specified"
    result["contract_vl"] = "Not Specified"
    result["business"] = "Not Specified"

    if not pa_number:
        return result

    # Initializing Fields to None
    finance_manager = "Not Specified"
    start_date = "Not Specified"
    end_date = "Not Specified"
    contract_value = "Not Specified"
    business_unit = "Not Specified"

    pmeo_entry = None

    try:
        # Tries connection to PMEOMDWH Database

        # PMEO entry
        pmeo_entry = PMM.objects.filter(project_id=str(pa_number))[0]
        LOGGER.debug("PMEO Entry: %s", pmeo_entry)

    except PMM.DoesNotExist:
        LOGGER.error("PMM Object with that PA does not exist")
    except (Exception, psycopg2.Error) as error:
        LOGGER.error("PMEOMDWH Connection failed or entry does not exist %s", error)
    # Fields from PMEO entry
    if pmeo_entry:
        finance_manager = pmeo_entry.finance_manager
        contract_value = pmeo_entry.contract_value
        business_unit = pmeo_entry.business

        if pmeo_entry.start_dt:
            start_date = pmeo_entry.start_dt.strftime("%m/%d/%Y")
        else:
            start_date = None

        if pmeo_entry.end_dt:
            start_date = pmeo_entry.end_dt.strftime("%m/%d/%Y")
        else:
            end_date = None

    LOGGER.debug("Finance Manager: %s", finance_manager)
    LOGGER.debug("Start Date: %s", start_date)
    LOGGER.debug("End Date: %s", end_date)
    LOGGER.debug("Contract Value: %s", contract_value)
    LOGGER.debug("Business Unit: %s", business_unit)

    result["finance_mgr"] = finance_manager
    result["start_dt"] = start_date
    result["end_dt"] = end_date
    result["contract_vl"] = contract_value
    result["business"] = business_unit

    return result
