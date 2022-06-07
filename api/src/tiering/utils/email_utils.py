import logging
from django.db.models import Q
from pandas import DataFrame
import pandas as pd
import pyodbc
from score_calculator.models.ProjectTable import ProjectTable
from tiering.models.pmeomdwh import PMEOMDWHMapping

LOGGER = logging.getLogger(__name__)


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
