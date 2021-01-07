import logging
import psycopg2

from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.pmeo_utils import get_pmeo_fields

LOGGER = logging.getLogger(__name__)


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
        LOGGER.debug("Start Date: %s", str(start_date))
        LOGGER.debug("End Date: %s", str(end_date))
        LOGGER.debug("Contract Value: %s", contract_value)
        project.finance_manager = finance_manager
        project.contracts_manager = contract_manager
        project.program_manager = project_manager
        project.start_date = start_date
        project.end_date = end_date
        project.contract_value = contract_value
        project.save_without_date_update()
