from tiering.utils.email_utils import (
    get_missing_program_contracts_manager,
    get_contract_manager_email_list,
    get_program_manager_email_list,
)
from tiering.utils.pmeo_utils import (
    get_finance_manager,
    get_start_date,
    get_contract_value,
    get_end_date,
)


def add_external_project_fields(project_dict: dict) -> dict:
    """ Adds all external fields to the project dictionary """

    try:
        contract_manager = get_contract_manager_email_list(project_dict["pa_number"])
        project_dict["contract_manager"] = (
            ", ".join(contract_manager) if contract_manager else ""
        )
    except IndexError:
        pass
    try:
        program_manager = get_program_manager_email_list(project_dict["pa_number"])
        project_dict["program_manager"] = (
            ", ".join(program_manager) if program_manager else ""
        )
    except IndexError:
        pass

    try:
        finance_manager = get_finance_manager(project_dict["pa_number"])
        project_dict["finance_manager"] = (
            finance_manager if finance_manager != "Not Specified" else ""
        )
    except IndexError:
        pass

    try:
        contract_value = get_contract_value(project_dict["pa_number"])
        project_dict["contract_value"] = (
            contract_value if contract_value != "Not Specified" else ""
        )
    except IndexError:
        pass

    try:
        start_date = get_start_date(project_dict["pa_number"])
        project_dict["start_date"] = start_date if start_date != "Not Specified" else ""
    except IndexError:
        pass

    try:
        end_date = get_end_date(project_dict["pa_number"])
        project_dict["end_date"] = end_date if end_date != "Not Specified" else ""
    except IndexError:
        pass

    return project_dict
