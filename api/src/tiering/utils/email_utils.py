import logging
from django.db.models import Q
from pandas import DataFrame
import pandas as pd
import pyodbc
from score_calculator.models.ProjectTable import ProjectTable
from tiering.models.gcsdwh import (
    ProgramManagerMapping as PMM,
    ContractManagerMapping as CMM,
    HomeCASMapping as HCM,
)
from tiering.models.pmeomdwh import PMEOMDWHMapping
from tiering.utils.tabletools import get_formatted_name_string

LOGGER = logging.getLogger(__name__)


def get_program_manager_email_list(pa_number: str) -> []:
    """Given a pa_number, return the email addresses for the associated
    program_manager(s). Ideally, there is only one matching pairing of
    pa_number and program_manager, but this is not guaranteed due to
    legacy systems. A list of email addresses strings is expected by the
    caller.

    Return:
    Either an empty list if the program_manager is not known, or a list
    of the email address strings needed by the caller.
    """

    if not pa_number:
        return []

    rows = []
    try:
        rows = PMM.objects.filter(pa_number=str(pa_number))

    except pyodbc.Error as ex:
        sqlstate = ex.args[0]
        if sqlstate == "28000":
            LOGGER.error("GCH Connection failed: check password")

    if not rows:
        return []

    email_list = []

    for row in rows:
        if row.program_manager and row.program_manager.strip():
            try:
                name = row.program_manager.split(",")
                lname = name[0].split(" ")[0].strip()
                fname = name[1].split(" ")[0].strip()
                address = f"{fname}.{lname}@l3harris.com"
                email_list.append(address)
            except IndexError as ie:
                LOGGER.error("Failed to parse name '%s'", row.program_manager)
                raise ie

    return email_list


def get_contract_manager_email_list(pa_number: str) -> []:
    """Given a pa_number, return the email addresses for the associated
    contract_manager(s). Ideally, there is only one matching pairing of
    pa_number and program_manager, but this is not guaranteed due to
    legacy systems. A list of email addresses strings is expected by the
    caller.

    Return:
    Either an empty list if the program_manager is not known, or a list
    of the email address strings needed by the caller.
    """

    if not pa_number:
        return []

    rows = []
    try:
        rows = CMM.objects.filter(pa_number=str(pa_number))

    except pyodbc.Error as ex:
        sqlstate = ex.args[0]
        if sqlstate == "28000":
            LOGGER.error("GCH Connection failed: check password")

    if not rows:
        return []

    email_list = []

    for row in rows:
        if row.contract_manager and row.contract_manager.strip():
            try:
                name = row.contract_manager.split(",")
                lname = name[0].split(" ")[0].strip()
                fname = name[1].split(" ")[0].strip()
                address = f"{fname}.{lname}@l3harris.com"
                email_list.append(address)
            except IndexError as ie:
                LOGGER.error("Failed to parse name '%s'", row.contract_manager)
                raise ie

    return email_list


def get_contract_manager(pa_number: str) -> str:
    """Given a pa_number, return the name for the associated
    contract_manager(s).

    Return:
    Either an empty str if the contract_manager is not known, or a str
    of the name needed by the caller.
    """
    if not pa_number:
        return "No PA number given"

    cm = "Not Specified"
    try:

        cm_exists = CMM.objects.filter(pa_number=str(pa_number)).exists()
        if cm_exists:
            cm_instance = CMM.objects.get(pa_number=str(pa_number))
            cm = cm_instance.contract_manager.strip()

        return cm

    except pyodbc.Error as ex:
        sqlstate = ex.args[0]
        if sqlstate == "28000":
            LOGGER.error("GCH Connection failed: check password")


def get_program_manager(pa_number: str) -> str:
    """Given a pa_number, return the name for the associated
    program_manager(s).

    Return:
    Either an empty str if the program_manager is not known, or a str
    of the name needed by the caller.
    """
    if not pa_number:
        return "No PA Number given"

    pm = "Not Specified"
    try:
        pm_exists = PMM.objects.filter(pa_number=str(pa_number)).exists()
        if pm_exists:
            pm_instance = PMM.objects.get(pa_number=str(pa_number))
            pm = pm_instance.program_manager.strip()
        return pm

    except pyodbc.Error as ex:
        sqlstate = ex.args[0]
        if sqlstate == "28000":
            LOGGER.error("GCH Connection failed: check password")


def get_missing_program_contracts_manager() -> DataFrame:
    """Return a Dataframe or list
    of missing program_manager(s) and contracts managers

    Return:
    Either an empty [] if there are no results
    or a Dataframe of instances
    where program_manager or contracts managers are missing
    """

    pm_missing = pd.DataFrame()
    try:
        pas = [pa[0] for pa in ProjectTable.objects.all().values_list("pa_number")]
        pa_in_both = [
            pa[0]
            for pa in PMEOMDWHMapping.objects.filter(project_id__in=pas).values_list(
                "project_id"
            )
        ]
        missing_PMEO = [pa for pa in pas if pa not in pa_in_both]

        pm_missing = pd.DataFrame.from_records(
            PMEOMDWHMapping.objects.filter(
                (Q(project_manager=None) | Q(contract_manager=None))
                & Q(project_id__in=pas)
            ).values(
                "project_id",
                "project_name",
                "project_manager",
                "contract_manager",
                "finance_manager",
            ),
            columns=[
                "project_id",
                "project_name",
                "project_manager",
                "contract_manager",
                "finance_manager",
            ],
        )
        pm_missing["Found in PMEO Meta Data"] = "YES"
        for pa in missing_PMEO:
            pa_instance = ProjectTable.objects.filter(pa_number=pa)[0]
            name = pa_instance.proj_description
            pa = pa_instance.pa_number
            pm_missing = pm_missing.append(
                {
                    "project_id": pa,
                    "project_name": name,
                    "Found in PMEO Meta Data": "NO",
                },
                ignore_index=True,
            )

        pm_missing = pm_missing.rename(
            {
                "project_id": "PA Number",
                "project_name": "Project Name",
                "project_manager": "Program Manager",
                "contract_manager": "Contracts Manager",
                "finance_manager": "Finance Manager",
            },
            axis=1,
        )

        return pm_missing

    except pyodbc.Error as ex:
        sqlstate = ex.args[0]
        if sqlstate == "28000":
            LOGGER.error("GCH Connection failed: check password")


def get_email_addresses_from_name(name_str: str) -> []:
    """Given the name of a person (no particular format), retrieve
    zero or more email addresses.
    """

    email_rows = []

    # If possible, convert name into format "lastname, firstname"
    name_formatted = get_formatted_name_string(name_str)

    # Get all email addresses associated with the formatted employee name.
    tmp_email_rows = HCM.objects.filter(employee_name=name_formatted)
    if len(tmp_email_rows) > 0:
        email_rows = [e.employee_email for e in tmp_email_rows if e.employee_email]

    return email_rows


def update_manager_emails(project: ProjectTable):
    """Get email address lists for each manager for a project"""

    # Program Manager email
    pm_email_list = []
    if project.program_manager:
        pm_email_list = get_email_addresses_from_name(project.program_manager)
    project.program_manager_email = str(pm_email_list)

    # Finance Manager email
    fm_email_list = []
    if project.finance_manager:
        fm_email_list = get_email_addresses_from_name(project.finance_manager)
    project.finance_manager_email = str(fm_email_list)

    # Contracts Manager email
    cm_email_list = []
    if project.contracts_manager:
        cm_email_list = get_email_addresses_from_name(project.contracts_manager)
    project.contracts_manager_email = str(cm_email_list)
