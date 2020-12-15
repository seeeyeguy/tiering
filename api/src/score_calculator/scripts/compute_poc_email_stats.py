import ast

from score_calculator.models.ProjectTable import ProjectTable
from tiering.utils.email_utils import (
    get_contract_manager_email_list,
    get_program_manager_email_list,
)

COMPARE_TO_CONSTRUCTED = False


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

    # Number of projects w/ Program/Finance/Contracts Managers w/ exactly one email
    num_single_email_pms = 0
    num_single_email_fms = 0
    num_single_email_cms = 0

    # Number of projects w/ Program/Finance/Contracts Managers w/ multiple email addresses
    num_multi_email_pms = 0
    num_multi_email_fms = 0
    num_multi_email_cms = 0

    # Number of Program/Finance/Contracts Manager email addresses that differ
    # from the FirstName.LastName@L3Harris.com format.
    num_diff_emails_pm = 0
    num_diff_emails_cm = 0

    # Compute 
    all_tiering_projects = ProjectTable.objects.all()
    for project in all_tiering_projects:

        # Program Manager statistics
        if project.program_manager_email:
            print(f"PM email: {project.program_manager_email}")
            try:
                pm_email_list = ast.literal_eval(project.program_manager_email)
            except:
                print(f"{project.program_manager_email}")
                return
            if len(pm_email_list) == 1:
                num_single_email_pms += 1
            elif len(pm_email_list) > 1:
                num_multi_email_pms += 1

            # Compare with manually constructed emails
            if COMPARE_TO_CONSTRUCTED:
                alt_pm_email_list = get_program_manager_email_list(project.pa_number)
                pm_email_intersect = set(pm_email_list).intersection(set(alt_pm_email_list))
                if len(alt_pm_email_list) > 0 and len(pm_email_intersect) == 0:
                    num_diff_emails_pm += 1
            
        # Finance Manager statistics
        # Note: There is no function to manually construct FM emails
        if project.finance_manager_email:
            print(f"FM email: {project.finance_manager_email}")
            try:
                fm_email_list = ast.literal_eval(project.finance_manager_email)
            except:
                print(f"Error: Could not unpack {project.finance_manager_email}")
                return
            if len(fm_email_list) == 1:
                num_single_email_fms += 1
            elif len(fm_email_list) > 1:
                num_multi_email_fms += 1
        
        # Contracts Manager statistics
        if project.contracts_manager_email:
            print(f"CM email: {project.contracts_manager_email}")
            try:
                cm_email_list = ast.literal_eval(project.contracts_manager_email)
            except:
                print(f"Error: Could not unpack {project.contracts_manager_email}")
                return
            if len(cm_email_list) == 1:
                num_single_email_cms += 1
            elif len(cm_email_list) > 1:
                num_multi_email_cms += 1
            
            # Compare with manually constructed emails
            if COMPARE_TO_CONSTRUCTED:
                alt_cm_email_list = get_contract_manager_email_list(project.pa_number)
                cm_email_intersect = set(cm_email_list).intersection(set(alt_cm_email_list))
                if len(alt_cm_email_list) > 0 and len(cm_email_intersect) == 0:
                    num_diff_emails_cm += 1
    
    # Display statistics
    print(f"# Tiering projects: {len(all_tiering_projects)}")
    print(f"# Tiering projects w/ PMs w/ single email address: {num_single_email_pms}")
    print(f"# Tiering projects w/ FMs w/ single email address: {num_single_email_fms}")
    print(f"# Tiering projects w/ CMs w/ single email address: {num_single_email_cms}")
    print(f"# Tiering projects w/ PMs w/ multiple email addresses: {num_multi_email_pms}")
    print(f"# Tiering projects w/ FMs w/ multiple email addresses: {num_multi_email_fms}")
    print(f"# Tiering projects w/ CMs w/ multiple email addresses: {num_multi_email_cms}")
    print(f"# Tiering projects w/ non-standard PM email address(es): {num_diff_emails_pm}")
    print(f"# Tiering projects w/ non-standard CM email address(es): {num_diff_emails_cm}")
