from score_calculator.models.ProjectTable import ProjectTable
from tiering.utils.email_utils import update_manager_emails


def run():
    """ Store email addresses retrieved for each project contact
    (i.e. Program/Finance/Contracts Managers).
    """

    all_tiering_entries = ProjectTable.objects.all()
    for project in all_tiering_entries:
        update_manager_emails(project)
        project.save_without_date_update()
