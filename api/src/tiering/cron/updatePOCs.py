"""
This file contains functionality to update fields for program
points of contact (POCs), specifically:
1. Program Manager (PM)
2. Finance Manager (FM)
3. Contracts Manager (CM)
"""

"""from score_calculator.models.ProjectTable import ProjectTable
from tiering.utils.email_utils import (
    get_contract_manager_email_list,
    get_finance_manager_email_list,
    get_program_manager_email_list,
)
from tiering.utils.pmeo_utils import (
    get_contracts_manager,
    get_finance_manager,
    get_program_manager,
)"""

from tiering.utils.email_utils import get_email_addresses_from_name
from score_calculator.models.ProjectTable import ProjectTable

'''
def update_points_of_contact(pa_num: str):
    """
    Given a pa_number, set the POC fields in ProjectTable with those
    values associated with the project entry.
    """
    # filtered = ProjectTable.objects.filter(pa_number=pa_num)
    # if len(filtered) == 0:
        # return    
    # project = filtered[0]
    pa_num = project.pa_number
    
    # Save POC info to ProjectTable
    project.program_manager = get_program_manager(pa_num, replace_null=False)
    project.program_manager_email = get_program_manager_email_list(pa_num)
    project.finance_manager = get_finance_manager(pa_num, replace_null=False)
    project.finance_manager_email = get_finance_manager_email_list(pa_num)
    project.contracts_manager = get_contracts_manager(pa_num, replace_null=False)
    project.contracts_manager_email = get_contract_manager_email_list(pa_num)
    project.save()


def run():
    """ Updates PM/FM/CM names and email addresses. """
    for project in ProjectTable.objects.all():
        update_points_of_contact(project)
'''


def run():
    """ Store email addresses retrieved for each project contact
    (i.e. Program/Finance/Contracts Managers).
    """

    num_projects_updated_pm = 0
    num_projects_updated_fm = 0
    num_projects_updated_cm = 0

    all_tiering_entries = ProjectTable.objects.all()
    for project in all_tiering_entries:
        print("Project++")
        # Program Manager email
        pm_email_list = "[]"
        if project.program_manager:
            pm_email_list = get_email_addresses_from_name(project.program_manager)
            if pm_email_list:
                num_projects_updated_pm += 1
            print(f"{project.program_manager} = {pm_email_list}")
        project.program_manager_email = str(pm_email_list)
        
        # Finance Manager email
        fm_email_list = "[]"
        if project.finance_manager:
            fm_email_list = get_email_addresses_from_name(project.finance_manager)
            if fm_email_list:
                num_projects_updated_fm += 1
            print(f"{project.finance_manager} = {fm_email_list}")
        project.finance_manager_email = str(fm_email_list)
        
        # Contracts Manager email
        cm_email_list = "[]"
        if project.contracts_manager:
            cm_email_list = get_email_addresses_from_name(project.contracts_manager)
            if cm_email_list:
                num_projects_updated_cm += 1
            print(f"{project.contracts_manager} = {cm_email_list}")
        project.contracts_manager_email = str(cm_email_list)
    
        project.save_without_date_update()

    print(f"PMs updated: {num_projects_updated_pm}")
    print(f"FMs updated: {num_projects_updated_fm}")
    print(f"CMs updated: {num_projects_updated_cm}")
