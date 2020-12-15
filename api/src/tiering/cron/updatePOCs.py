from score_calculator.models.ProjectTable import ProjectTable
from tiering.utils.email_utils import get_email_addresses_from_name


def run():
    """ Store email addresses retrieved for each project contact
    (i.e. Program/Finance/Contracts Managers).
    """

    num_projects_updated_pm = 0
    num_projects_updated_fm = 0
    num_projects_updated_cm = 0

    all_tiering_entries = ProjectTable.objects.all()
    for project in all_tiering_entries:

        # Program Manager email
        pm_email_list = "[]"
        if project.program_manager:
            pm_email_list = get_email_addresses_from_name(project.program_manager)
            if pm_email_list:
                num_projects_updated_pm += 1
        project.program_manager_email = str(pm_email_list)

        # Finance Manager email
        fm_email_list = "[]"
        if project.finance_manager:
            fm_email_list = get_email_addresses_from_name(project.finance_manager)
            if fm_email_list:
                num_projects_updated_fm += 1
        project.finance_manager_email = str(fm_email_list)

        # Contracts Manager email
        cm_email_list = "[]"
        if project.contracts_manager:
            cm_email_list = get_email_addresses_from_name(project.contracts_manager)
            if cm_email_list:
                num_projects_updated_cm += 1
        project.contracts_manager_email = str(cm_email_list)

        project.save_without_date_update()

    print(f"PMs updated: {num_projects_updated_pm}")
    print(f"FMs updated: {num_projects_updated_fm}")
    print(f"CMs updated: {num_projects_updated_cm}")
