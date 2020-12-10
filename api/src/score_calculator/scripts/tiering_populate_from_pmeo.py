import logging
import psycopg2
from score_calculator.models.ProjectTable import ProjectTable
from tiering.models.pmeomdwh import PMEOMDWHMapping as PMM

LOGGER = logging.getLogger(__name__)

def get_manager_fields(pa_number: str) -> str:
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
    manager_fields = dict()
    finance_manager = None
    contract_manager = None
    project_manager = None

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
            manager_fields["finance_manager"] = finance_manager
            manager_fields["contract_manager"] = contract_manager
            manager_fields["project_manager"] = project_manager
            return manager_fields

    except (Exception, psycopg2.Error) as error:
        LOGGER.error("PMEOMDWH Connection failed or entry does not exist %s", error)

    manager_fields["finance_manager"] = finance_manager
    manager_fields["contract_manager"] = contract_manager
    manager_fields["project_manager"] = project_manager

    return manager_fields

def run():
    """ Update PMEO fields on Tiering for all projects """

    all_tiering_entries = ProjectTable.objects.all()
    for project in all_tiering_entries:
        pa_number = project.pa_number
        manager_fields = get_manager_fields(pa_number)
        finance_manager = manager_fields["finance_manager"]
        contract_manager = manager_fields["contract_manager"]
        project_manager = manager_fields["project_manager"]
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
        project.finance_manager = finance_manager
        project.contracts_manager = contract_manager
        project.program_manager = project_manager
        project.save_without_date_update()
        print("PA Number: ", project.pa_number)
        print("Finance Manager: ", project.finance_manager)
        print("Contracts Manager: ", project.contracts_manager)
        print("Project Manager: ", project.program_manager)
        print()
