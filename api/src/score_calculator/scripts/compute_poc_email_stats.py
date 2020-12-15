import ast

from score_calculator.models.ProjectTable import ProjectTable


def run():
    """
    This function executes the following steps:
    1. Updates the PM/FM/CM name and email address fields in ProjectTable.
        a. Note, PM=Program Manager, FM=Finance Manager, CM=Contracts Manager
        b. It's assumed that /api/src/tiering/cron/PIMIngest.py has been manually
           run before this script is run.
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
