import logging
import psycopg2
from tiering.models.pmeomdwh import PMEOMDWHMapping as PMM
from tiering.models.PMEOMDTieringMapping import PMEOMDTieringMapping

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


def load_tiering_mappings() -> dict:
    """
    Load all PMEO to Tiering mappings into a dict.

    Return:
        * (dict): A dict that given a field and value
            returns the equivalent value for the Tiering UI
            of that field.
    """
    mappings = {}
    for row in PMEOMDTieringMapping.objects.all():
        mappings[(row.pmeo_field, row.pmeo_value)] = row.tiering_ui_value
    return mappings


def get_mapped_value(mappings: dict, field: str, value: str) -> str:
    """
    This should be more optimal to use in cases where we're looping through
    entries and getting their Tiering UI values for the relevant fields.
    When using the previous implementation (get_mapped_tiering_value) in a loop,
    it would query once for every relevant field for every entry.

    The idea is that the load_tiering_mappings is called to query for the
    mapping once and this function re-uses the mappings while in memory.

    Accepts:
        * mappings (dict): A dict that given a field and value
            returns the equivalent value for the Tiering UI
            of that field.
        * field (string): Name of field e.g. "Contract Type"
        * value (string): Original value to be mapped.

    Return:
        * (string): Corresponding Tiering UI text for given field.
    """
    if not field or not value:
        return None if field == "Contract Type" else value

    result = mappings.get((field, value))
    if result:
        return result

    return None if field == "Contract Type" else value


def get_mapped_tiering_value(pmeo_field: str, pmeo_value: str):
    """
    Accepts:
        * pmeo_field (string): Type of field from PMEO e.g. "Contract Type"
        * pmeo_value (string): Value from PMEO to be mapped.

    Return:
        * tiering_ui_value (string): Corresponding Tiering UI text for given division.
    """
    if pmeo_field and pmeo_value:
        # Find matching mapping for given PMEO field and value.
        pmeo_mapping = PMEOMDTieringMapping.objects.filter(
            pmeo_field=pmeo_field, pmeo_value=pmeo_value
        ).first()

        if pmeo_mapping:
            return pmeo_mapping.tiering_ui_value

    # Return none for the Contract Type if no mapping exists.
    if pmeo_field == "Contract Type":
        return None

    return pmeo_value


def get_contract_type(pa_number: str) -> str:
    """
    Given a pa_number, return the contract_type associated
    with it.

    Return:
    Either an empty str if the contract_type is not known, or a str
    of the contract_type needed by the caller.
    """
    if not pa_number:
        return "Not Specified"

    # Initializing Contract Type to None
    contract_type = None

    try:
        # Tries connection to PMEOMDWH Database
        # Check if PMEO entry exists
        pmeo_entry_exists = PMM.objects.filter(project_id=str(pa_number)).exists()
        LOGGER.debug("PMEO Exists: %s", pmeo_entry_exists)
        if pmeo_entry_exists:
            # PMEO entry
            pmeo_entry = PMM.objects.filter(project_id=str(pa_number))[0]
            LOGGER.debug("PMEO Entry: %s", pmeo_entry)
            # Contract Type from PMEO entry
            contract_type = pmeo_entry.contract_type
            LOGGER.debug("Contract Type: %s", contract_type)
            return contract_type

    except (Exception, psycopg2.Error) as error:
        LOGGER.error("PMEOMDWH Connection failed or entry does not exist %s", error)

    if contract_type is None:
        contract_type = "Not Specified"
    return contract_type


def get_pmeo_fields(pa_number: str) -> str:
    """
    Given a pa_number, return the manager fields for the associated
    pa_number.

    Return:
    A dictionary of values from PMEO MD, initialized to None if no
    data was found for the given PA.
    """

    # Initializing Manager Fields to None
    pmeo_fields = {
        "finance_manager": None,
        "finance_manager_email": None,
        "contract_manager": None,
        "contract_manager_email": None,
        "project_manager": None,
        "project_manager_email": None,
        "contract_value": None,
        "start_date": None,
        "end_date": None,
        "business": None,
        "segment": None,
        "sector": None,
        "division": None,
        "major_project": None,
        "contract_type": None,
        "project_name": None,
    }

    if not pa_number:
        return pmeo_fields

    try:
        # Tries connection to PMEOMDWH Database
        # Check if PMEO entry exists
        pmeo_entry_exists = PMM.objects.filter(project_id=str(pa_number)).exists()
        LOGGER.debug("PMEO Exists: %s", pmeo_entry_exists)
        if pmeo_entry_exists:
            # PMEO entry
            pmeo_entry = PMM.objects.filter(project_id=str(pa_number))[0]
            LOGGER.debug("PMEO Entry: %s", pmeo_entry)

            # Manager Fields from PMEO entry
            pmeo_fields["finance_manager"] = pmeo_entry.finance_manager
            pmeo_fields["finance_manager_email"] = pmeo_entry.finance_manager_email

            pmeo_fields["contract_manager"] = pmeo_entry.contract_manager
            pmeo_fields["contract_manager_email"] = pmeo_entry.contract_manager_email

            pmeo_fields["project_manager"] = pmeo_entry.project_manager
            pmeo_fields["project_manager_email"] = pmeo_entry.project_manager_email

            pmeo_fields["business"] = pmeo_entry.business
            pmeo_fields["segment"] = get_mapped_tiering_value(
                "Segment", pmeo_entry.segment
            )
            pmeo_fields["sector"] = get_mapped_tiering_value(
                "Sector", pmeo_entry.sector
            )
            pmeo_fields["division"] = get_mapped_tiering_value(
                "Division", pmeo_entry.division
            )
            pmeo_fields["major_project"] = pmeo_entry.major_project

            # Date fields from PMEO entry
            pmeo_fields["start_date"] = pmeo_entry.start_dt
            pmeo_fields["end_date"] = pmeo_entry.end_dt

            # Contract Value from PMEO entry
            pmeo_fields["contract_value"] = pmeo_entry.contract_value

            # Contract Type from PMEO entry
            pmeo_fields["contract_type"] = get_mapped_tiering_value(
                "Contract Type", pmeo_entry.contract_type
            )

            pmeo_fields["project_name"] = pmeo_entry.project_name

            LOGGER.debug(pmeo_fields)

            return pmeo_fields

    except (Exception, psycopg2.Error) as error:
        LOGGER.error("PMEOMDWH Connection failed or entry does not exist %s", error)

    return pmeo_fields


def get_pmeo_emails(pa_number: str):
    """
    Given a pa_number, return the manager email fields for the
    associated pa_number.

    Return:
    A dictionary of emails, initialized to an empty string if none
    were found for the given PA.
    """

    manager_emails = {"pm_email": "", "cm_email": "", "fm_email": ""}

    try:
        if pa_number.strip():
            pmm_entry = PMM.objects.filter(project_id=pa_number).first()

        if pmm_entry:
            manager_emails["pm_email"] = pmm_entry.project_manager_email
            manager_emails["cm_email"] = pmm_entry.contract_manager_email
            manager_emails["fm_email"] = pmm_entry.finance_manager_email

    except PMM.DoesNotExist:
        LOGGER.error("CRM Object with that CRM ID does not exist")

    return manager_emails
