import ast

from score_calculator.models.ProjectTable import ProjectTable


def get_unique(model, column):
    """Get unique values in a column for a given table model."""
    return [
        row[column]
        for row in list(model.objects.order_by(column).values(column).distinct())
    ]


def get_stored_program_manager_email_list(
    project: ProjectTable,
    exactly_one: bool = False,
) -> []:
    """Given a ProjectTable model, returns the email addresses associated
    with the Program Manager.  Returns empty list if exactly_one is True
    and if there is not exactly one associated email address.
    """

    pm_email_list = []

    if project.program_manager_email:
        pm_email_list = ast.literal_eval(project.program_manager_email)
    if exactly_one is True and len(pm_email_list) != 1:
        pm_email_list = []

    return pm_email_list


def get_stored_contract_manager_email_list(
    project: ProjectTable,
    exactly_one: bool = False,
) -> []:
    """Given a ProjectTable model, returns the email addresses associated
    with the Contracts Manager.  Returns empty list if exactly_one is True
    and if there is not exactly one associated email address.
    """

    cm_email_list = []

    if project.contracts_manager_email:
        cm_email_list = ast.literal_eval(project.contracts_manager_email)
    if exactly_one is True and len(cm_email_list) != 1:
        cm_email_list = []

    return cm_email_list


def get_stored_finance_manager_email_list(
    project: ProjectTable,
    exactly_one: bool = False,
) -> []:
    """Given a ProjectTable model, returns the email addresses associated
    with the Finance Manager.  Returns empty list if exactly_one is True
    and if there is not exactly one associated email address.
    """

    fm_email_list = []

    if project.finance_manager_email:
        fm_email_list = ast.literal_eval(project.finance_manager_email)
    if exactly_one is True and len(fm_email_list) != 1:
        fm_email_list = []

    return fm_email_list


def get_stored_program_manager(project: ProjectTable) -> str:
    """Given a ProjectTable model, returns the associated program manager name
    with format "lastname, firstname".
    """

    pm_formatted = "Not Specified"

    if project.program_manager:
        pm_formatted = get_formatted_name_string(project.program_manager)

    return pm_formatted


def get_stored_finance_manager(project: ProjectTable) -> str:
    """Given a ProjectTable model, returns the associated finance manager name
    with format "lastname, firstname".
    """

    fm_formatted = "Not Specified"

    if project.finance_manager:
        fm_formatted = get_formatted_name_string(project.finance_manager)

    return fm_formatted


def get_stored_contracts_manager(project: ProjectTable) -> str:
    """Given a ProjectTable  model, returns the associated contracts manager name
    with format "lastname, firstname".
    """
    cm_formatted = "Not Specified"

    if project.contracts_manager:
        cm_formatted = get_formatted_name_string(project.contracts_manager)

    return cm_formatted


def get_formatted_name_string(name_str: str) -> str:
    """Given the name of a person, which may follow one of any set of
    formatting conventions, returns a name string of the form:
    "lastname, firstname [middle_name or middle_initial]"
    Expected name formats are described on this page:
    https://confluenceopen01.gs.myharris.net/display/DSA/Tiering+Manager+Name+Formats
    """

    if name_str is None:
        return None

    dot_splits = [s for s in name_str.split(".") if s.strip() != ""]
    comma_splits = [s for s in name_str.split(",") if s.strip() != ""]

    # Case 1: lastname.firstname (e.g. Dunlevy.Michael)
    if len(dot_splits) == 2:
        return f"{dot_splits[0]}, {dot_splits[1]}"

    # Case 2: lastname.number.firstname (e.g. Bates.3.Bill)
    if len(dot_splits) == 3 and dot_splits[1].isnumeric():
        return f"{dot_splits[0]}, {dot_splits[2]}"

    # Case 3: lastname.firstname.middle_initial (e.g. Murphy.Steven.R)
    if len(dot_splits) == 3 and not dot_splits[2].isnumeric():
        return f"{dot_splits[0]}, {dot_splits[1]} {dot_splits[2]}"

    # Case 4: lastname,firstname
    if len(comma_splits) == 2:
        return f"{comma_splits[0]}, {comma_splits[1]}"

    return name_str
