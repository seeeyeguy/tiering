import logging
from score_calculator.models.ProjectTable import PROJECT_TYPE_PROPOSAL, ProjectTable

LOGGER = logging.getLogger(__name__)


def run(*args):
    """ Update external fields (currently provided by CRM or PMEO depending
    on project type) for all Projects in Tiering.

    PMO-937: Updated script to enable the use of the script to manually update
            only 'Programs' project types or only 'Proposal' project types.

            1) Can manually run the script for only updating Programs with the
            following command:
docker-compose exec api python manage.py runscript
score_calculator.cron.update_external_fields --script-args manual_update_programs

            2) Can manually run the script for only updating Proposals with the
            following command:
docker-compose exec api python manage.py runscript
score_calculator.cron.update_external_fields --script-args manual_update_proposals
    """

    if "manual_update_programs" in args:
        projects = ProjectTable.objects.exclude(project_type=PROJECT_TYPE_PROPOSAL)
        print("Updating Programs project type only")

    elif "manual_update_proposals" in args:
        projects = ProjectTable.objects.filter(project_type=PROJECT_TYPE_PROPOSAL)
        print("Updating Proposals project type only")

    else:
        projects = ProjectTable.objects.all()
        print("Updating Programs and Proposals project types")
        print(
            """
            * Please add '--script-args manual_update_programs' to manually
            update Programs only.

            * Please add '--script-args manual_update_proposals' to manually
            update Proposals only
            """
        )

    for project in projects:

        try:
            LOGGER.info("Updating project with id: %s", {project.id})
            project.update_external_fields(save=True)

        except Exception as exc:
            LOGGER.error(
                """The following error: %s occurred when attempting
                to update project with id: %s""",
                exc,
                {project.id},
            )
