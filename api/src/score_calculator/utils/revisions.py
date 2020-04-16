from reversion.models import Version
from score_calculator.models.ProjectTable import ProjectTable


def convert_revision_to_json_serializable(rev):
    """ Converts a Revision object to a JSON serializable
        format expected by the Web UI """

    return {"id": rev.id, "comment": rev.comment}


def get_revisions_for_project(project):
    """ Given a project get all it's revisions """

    versions = Version.objects.get_for_object(project)

    return [convert_revision_to_json_serializable(version.revision) for version in versions]
