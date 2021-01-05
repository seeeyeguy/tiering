import ast

from score_calculator.models.ProjectTable import ProjectTable
from tiering.utils.tabletools import (
    get_stored_contract_manager_email_list as getcme,
    get_stored_finance_manager_email_list as getfme,
    get_stored_program_manager_email_list as getpme,
    get_stored_contracts_manager as getcm,
    get_stored_finance_manager as getfm,
    get_stored_program_manager as getpm,
)

NUM_EMAIL_DISPLAY = 1000


def display_email_values(limit: int):
    """Prints some up to [limit] email values to demonstrate that email addresses
    were retrieved and stored correctly.
    """

    num_displayed = 0

    if limit < 1:  # Nice try...
        return

    all_tiering_projects = ProjectTable.objects.all()
    for project in all_tiering_projects:

        cm_name = getcm(project)
        cm_emails = getcme(project)
        fm_name = getfm(project)
        fm_emails = getfme(project)
        pm_name = getpm(project)
        pm_emails = getpme(project)

        if cm_emails or fm_emails or pm_emails:
            print("Project Info\n")
            print(f"\t{project.pa_number}")

            # Contracts Manager info
            print(f"\tcontracts_manager:\t{project.contracts_manager}")
            print(f"\tcon_mgr_formatted:\t{cm_name}")
            print(f"\tcontracts_manager_em:\t{project.contracts_manager_email}")
            print(f"\tcm_emails_formatted:\t{cm_emails}")
            print("")

            # Finance Manager info
            print(f"\tfinance_manager:\t{project.finance_manager}")
            print(f"\tfin_mgr_formatted:\t{fm_name}")
            print(f"\tfinance_manager_email:\t{project.finance_manager_email}")
            print(f"\tfm_emails_formatted:\t{fm_emails}")
            print("")

            # Program Manager info
            print(f"\tprogram_manager:\t{project.program_manager}")
            print(f"\tpro_mgr_formatted:\t{pm_name}")
            print(f"\tprogram_manager_email:\t{project.program_manager_email}")
            print(f"\tpm_emails_formatted:\t{pm_emails}")
            print("")

            num_displayed += 1

        if num_displayed > limit:
            break



def compute_aggregate_email_stats():
    """This function executes the following steps:
    1. Updates the PM/FM/CM name and email address fields in ProjectTable.
        a. Note, PM=Program Manager, FM=Finance Manager, CM=Contracts Manager
        b. It's assumed that following scripts have been run already (in this order):
            1. /api/src/tiering/cron/PIMIngest.py
            2. /api/src/score_calculator/cron/tiering_populate_from_pmeo.py
            3. /api/src/tiering/cron/updatePOCs.py
    2. Displays the following statistics on points of contact or POCs (PM/FM/CM):
        a. Number of email addresses that differ from firstname.lastname@L3Harris.com
        b. Number of POCs for whom multiple email addresses were retrieved
    """

    # Number of projects w/ managers w/ exactly one email
    num_single_email_pms = 0
    num_single_email_fms = 0
    num_single_email_cms = 0

    # Number of projects w/ managers w/ multiple email addresses
    num_multi_email_pms = 0
    num_multi_email_fms = 0
    num_multi_email_cms = 0

    all_tiering_projects = ProjectTable.objects.all()
    for project in all_tiering_projects:

        # Program Manager statistics
        if project.program_manager_email:
            pm_email_list = ast.literal_eval(project.program_manager_email)
            if len(pm_email_list) == 1:
                num_single_email_pms += 1
            elif len(pm_email_list) > 1:
                num_multi_email_pms += 1

        # Finance Manager statistics
        if project.finance_manager_email:
            fm_email_list = ast.literal_eval(project.finance_manager_email)
            if len(fm_email_list) == 1:
                num_single_email_fms += 1
            elif len(fm_email_list) > 1:
                num_multi_email_fms += 1

        # Contracts Manager statistics
        if project.contracts_manager_email:
            cm_email_list = ast.literal_eval(project.contracts_manager_email)
            if len(cm_email_list) == 1:
                num_single_email_cms += 1
            elif len(cm_email_list) > 1:
                num_multi_email_cms += 1

    # Display statistics
    print(f"# projects: {len(all_tiering_projects)}")
    print(f"# projects w/ PMs w/ single email address: {num_single_email_pms}")
    print(f"# projects w/ FMs w/ single email address: {num_single_email_fms}")
    print(f"# projects w/ CMs w/ single email address: {num_single_email_cms}")
    print(f"# projects w/ PMs w/ multiple email addresses: {num_multi_email_pms}")
    print(f"# projects w/ FMs w/ multiple email addresses: {num_multi_email_fms}")
    print(f"# projects w/ CMs w/ multiple email addresses: {num_multi_email_cms}")


def run():
    """ Computes aggregate statistics and prints example POC email addresses"""

    display_email_values(limit=NUM_EMAIL_DISPLAY)
    compute_aggregate_email_stats()
