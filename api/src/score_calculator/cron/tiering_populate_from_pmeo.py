import logging
import psycopg2
from dateutil import parser
from score_calculator.models.ProjectTable import ProjectTable
from tiering.models.pmeomdwh import PMEOMDWHMapping as PMM

LOGGER = logging.getLogger(__name__)

def get_pmeo_fields(pa_number: str) -> str:
    """
    Given a pa_number, return the manager fields for the associated
    pa_number.

    Return:
    Either an empty list if entries with that pa_number are not known, or the list
    of the manager fields.
    """
    if not pa_number:
        return "Not Specified"

    # Initializing Manager Fields to None
    pmeo_fields = dict()
    finance_manager = None
    contract_manager = None
    project_manager = None
    contract_value = None
    start_date = None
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
            # Manager Fields from PMEO entry
            finance_manager = pmeo_entry.finance_manager
            contract_manager = pmeo_entry.contract_manager
            project_manager = pmeo_entry.project_manager
            LOGGER.debug("Finance Manager: %s", finance_manager)
            LOGGER.debug("Contracts Manager: %s", contract_manager)
            LOGGER.debug("Project Manager: %s", project_manager)
            pmeo_fields["finance_manager"] = finance_manager
            pmeo_fields["contract_manager"] = contract_manager
            pmeo_fields["project_manager"] = project_manager
            # Date fields from PMEO entry
            start_date = pmeo_entry.start_dt
            if start_date is not None:
                start_date = start_date.strftime("%Y-%m-%dT%H:%M:%SZ")
            end_date = pmeo_entry.end_dt
            if end_date is not None:
                end_date = end_date.strftime("%Y-%m-%dT%H:%M:%SZ")
            LOGGER.debug("Start Date: %s", start_date)
            LOGGER.debug("End Date: %s", end_date)
            pmeo_fields["start_date"] = start_date
            pmeo_fields["end_date"] = end_date
            # Contract Value from PMEO entry
            contract_value = pmeo_entry.contract_value
            LOGGER.debug("Contract Value: %s", contract_value)
            pmeo_fields["contract_value"] = contract_value
            return pmeo_fields

    except (Exception, psycopg2.Error) as error:
        LOGGER.error("PMEOMDWH Connection failed or entry does not exist %s", error)

    pmeo_fields["finance_manager"] = finance_manager
    pmeo_fields["contract_manager"] = contract_manager
    pmeo_fields["project_manager"] = project_manager
    pmeo_fields["start_date"] = start_date
    pmeo_fields["end_date"] = end_date
    pmeo_fields["contract_value"] = contract_value

    return pmeo_fields

def run():
    """ Update PMEO fields on Tiering for all projects """

    all_tiering_entries = ProjectTable.objects.all()
    for project in all_tiering_entries:
        pa_number = project.pa_number
        pmeo_fields = get_pmeo_fields(pa_number)
        finance_manager = pmeo_fields["finance_manager"]
        contract_manager = pmeo_fields["contract_manager"]
        project_manager = pmeo_fields["project_manager"]
        start_date = pmeo_fields["start_date"]
        end_date = pmeo_fields["end_date"]
        contract_value = pmeo_fields["contract_value"]
        if finance_manager is None:
            finance_manager = "Not Specified"
        if contract_manager is None:
            contract_manager = "Not Specified"
        if project_manager is None:
            project_manager = "Not Specified"
        LOGGER.debug("PA Number: %s", pa_number)
        LOGGER.debug("Finance Manager: %s", finance_manager)
        LOGGER.debug("Contracts Manager: %s", contract_manager)
        LOGGER.debug("Project Manager: %s", project_manager)
        LOGGER.debug("Start Date: %s", start_date)
        LOGGER.debug("End Date: %s", end_date)
        LOGGER.debug("Contract Value: %s", contract_value)
        project.finance_manager = finance_manager
        project.contracts_manager = contract_manager
        project.program_manager = project_manager
        project.start_date = start_date
        project.end_date = end_date
        project.contract_value = contract_value
        project.save_without_date_update()
