from reversion.models import Version
from score_calculator.models.ProjectTable import ProjectTable


def run():
    """ Remove duplicate entries in ProjectTable caused by having 2 Tiering Prod
        Servers running at the same time. """
    # get all projects where last editor was PIM Automated Ingest

    pim_last_editor = ProjectTable.objects.filter(last_edited_by="PIM Automated Ingest")

    # We will make 1 pass where we find objects to delete, delete those all at once
    objs_to_delete = []

    for row in pim_last_editor:
        duplicate_projects = pim_last_editor.filter(
            proj_description=row.proj_description, pa_number=row.pa_number
        )

        # If there is more than one entry in list, add those to list of things to delete
        if len(duplicate_projects) > 1:
            for obj in duplicate_projects[1:]:
                objs_to_delete.append(obj)

    for project in objs_to_delete:
        # Delete row w/ all it's version history
        versions = Version.objects.get_for_object(project)

        for version in versions:
            version.revision.delete()
            version.delete()

        project.delete()
