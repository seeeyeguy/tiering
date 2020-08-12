from tiering.models.gcsdwh import (
    ProgramManagerMapping as PMM,
    ContractManagerMapping as CMM,
)


def get_program_manager_email_list(pa_number: str) -> []:
    """Given a pa_number, return the email addresses for the associated
    program_manager(s). Ideally, there is only one matching pairing of
    pa_number and program_manager, but this is not guaranteed due to
    legacy systems. A list of email addresses strings is expected by the
    caller.

    Returns:
        - Either an empty list if the program_manager is not known, or
        a list of the email address strings needed by the caller."""

    if not pa_number:
        return []

    rows = PMM.objects.filter(pa_number=str(pa_number))
    if not rows:
        return []

    email_list = []

    for row in rows:
        if row.program_manager:
            name = row.program_manager.split(",")
            lname = name[0].split(" ")[0].strip()
            fname = name[1].split(" ")[0].strip()
            address = f"{fname}.{lname}@l3harris.com"
            email_list.append(address)

    return email_list


def get_contract_manager_email_list(pa_number: str) -> []:
    """Given a pa_number, return the email addresses for the associated
    contract_manager(s). Ideally, there is only one matching pairing of
    pa_number and program_manager, but this is not guaranteed due to
    legacy systems. A list of email addresses strings is expected by the
    caller.

    Returns:
        - Either an empty list if the program_manager is not known, or
        a list of the email address strings needed by the caller."""

    if not pa_number:
        return []

    rows = CMM.objects.filter(pa_number=str(pa_number))
    if not rows:
        return []

    email_list = []

    for row in rows:
        if row.contract_manager:
            name = row.contract_manager.split(",")
            lname = name[0].split(" ")[0].strip()
            fname = name[1].split(" ")[0].strip()
            address = f"{fname}.{lname}@l3harris.com"
            email_list.append(address)

    return email_list
