from score_calculator.models.ProjectTable import ProjectTable


def run():
    """ Update external fields (currently provided by CRM or PMEO depending
    on project type) for all Projects in Tiering """

    for project in ProjectTable.objects.all():
        project.update_external_fields(save=True)
