from score_calculator.models.ProjectTable import PROJECT_TYPE_PROPOSAL, ProjectTable


def run(*args):
    """ Update external fields (currently provided by CRM or PMEO depending
    on project type) for all Projects in Tiering.

    PMO-937: Updated script to enable the use of the script to manually update
            only 'Programs/IRAD' project types or only 'Proposal' project types.

            1) Can manually run the script for only updating Programs/IRADs with the
            following command:
docker-compose exec api python manage.py runscript
score_calculator.cron.update_external_fields --script-args manual_update_programs_irads

            2) Can manually run the script for only updating Programs/IRADs with the
            following command:
docker-compose exec api python manage.py runscript
score_calculator.cron.update_external_fields --script-args manual_update_proposals
    """

    if "manual_update_programs_irads" in args:
        projects = ProjectTable.objects.exclude(project_type=PROJECT_TYPE_PROPOSAL)
        print("Updating Programs/IRADs project types only")

    elif "manual_update_proposals" in args:
        projects = ProjectTable.objects.filter(project_type=PROJECT_TYPE_PROPOSAL)
        print("Updating Proposals project types only")

    else:
        projects = ProjectTable.objects.all()
        print("Updating Programs, IRADS and Proposals project types")
        print(
            """
            * Please add '--script-args manual_update_programs_irads' to manually
            update Programs/IRADs only.

            * Please add '--script-args manual_update_proposals' to manually
            update Proposals only
            """
        )

    for project in projects:
        project.update_external_fields(save=True)
