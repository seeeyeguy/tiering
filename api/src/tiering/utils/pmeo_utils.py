import logging
import psycopg2
from tiering.models.pmeomdwh import PMEOMDWHMapping as PMM

LOGGER = logging.getLogger(__name__)

# Mapping of all project_type (Contract Type) values in PMEO Metadata
# to the UI dropdown options for Contract Type
CONTRACT_TYPE = {
    "1 - T&M": ["T&M", "T&MH", "T&MM", "TM", "T&MFP"],
    "4 - CPFF": ["CP", "CP Other", "CPFF"],
    "6 - CPIF/CPAF": ["CPAF", "CPIF"],
    "9 - Fixed Price (or IRAD)": ["FP", "FFP", "FPAF", "FPI", "FPIF", "FPLOE", "PROGM"],
}

# UPDATED_DIVISION_MAPPINGS is a mapping of old and new divisions.
# The "old" element is a deprecated division name. The "new" element
# is a new division name. Projects with an "old" division will have
# their value updated to that of the "new" division.
UPDATED_DIVISION_MAPPINGS = {
    "RSAT": "Release Systems & Antennas Products",
    "Space Superiority": "Space Superiority (Ground)",
    "Telemetry & RF Products": [
        "Telemetry & RF",
        "Telemetry & RF Products (San Diego)",
    ],
}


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


def get_mapped_division(division: str) -> str:
    """
    Given a division, return the corresponding
    mapped_division for the Tiering UI.

    Return:
    A string for mapped_division.
    """
    # Intializing mapped_division to division
    mapped_division = division

    for new_division_mapping, old_division_mapping in UPDATED_DIVISION_MAPPINGS.items():
        if division and division in old_division_mapping:
            mapped_division = new_division_mapping

    return mapped_division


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
            contract_type = pmeo_entry.project_type
            LOGGER.debug("Contract Type: %s", contract_type)
            return contract_type

    except (Exception, psycopg2.Error) as error:
        LOGGER.error("PMEOMDWH Connection failed or entry does not exist %s", error)

    if contract_type is None:
        contract_type = "Not Specified"
    return contract_type


def get_mapped_contract_type(pmeo_contract_type: str):
    """
    Given a PMEO Metadata project_type, return the corresponding
    mapped contract type for the Tiering UI.

    Return:
    A string for contract_type mapping.
    """

    # Intializing mapped contract type to None
    mapped_contract_type = None

    for contract_type_option, contract_types in CONTRACT_TYPE.items():
        if pmeo_contract_type and pmeo_contract_type in contract_types:
            mapped_contract_type = contract_type_option

    return mapped_contract_type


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
            pmeo_fields["segment"] = pmeo_entry.segment
            pmeo_fields["sector"] = pmeo_entry.sector
            pmeo_fields["division"] = get_mapped_division(pmeo_entry.division)

            # Date fields from PMEO entry
            pmeo_fields["start_date"] = pmeo_entry.start_dt
            pmeo_fields["end_date"] = pmeo_entry.end_dt

            # Contract Value from PMEO entry
            pmeo_fields["contract_value"] = pmeo_entry.contract_value

            # Contract Type from PMEO entry
            pmeo_fields["contract_type"] = get_mapped_contract_type(
                pmeo_entry.project_type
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
