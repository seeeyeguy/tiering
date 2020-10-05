import logging

from reversion.models import Version
from reversion.models import Revision

from score_calculator.models.ProjectTable import ProjectTable


LOGGER = logging.getLogger(__name__)


def convert_revision_to_json_serializable(version):
    """ Converts a Version object to a JSON serializable
        format expected by the Web UI """
    version_data = version.field_dict
    if (version_data["comments"]) is None:
        version_data["comments"] = ""

    return {
        "id": version.object.id,
        "version_id": version.id,
        "comments": version_data["comments"],
        "proj_description": version_data["proj_description"],
        "final_tier": version_data["final_tier"],
        "calculated_tier": version_data["calculated_tier"],
        "proposed_tier": version_data["proposed_tier"],
        "last_edited_at": version_data["last_edited_at"],
        "last_edited_by": version_data["last_edited_by"],
    }


def get_revisions_for_project(project):
    """ Given a project get all it's revisions """

    versions = Version.objects.get_for_object(project)

    return [
        convert_revision_to_json_serializable(version.revision) for version in versions
    ]


def query_changes_in_daterange(
    start_date, end_date, new_only=False, source="ALL", MAX_N_RESULTS=-1
):
    """ Helper for datebound queries. Returns a list of programs
        that have changed over a date range and revision lists for
        each of them.

        Pass in `True` for the optional parameter `new_only` if you
        are only looking for programs created in this daterange.

        Pass in 0 or a negative number for MAX_N_RESULTS to disable

        limiting result count """

    all_versions_in_range = Version.objects.filter(
        revision__date_created__range=(start_date, end_date)
    )

    if source != "ALL":
        if source == "PIM":
            all_versions_in_range = all_versions_in_range.filter(
                revision__comment__icontains="PIM Automated Ingest"
            )

        elif source == "USER":
            all_versions_in_range = all_versions_in_range.exclude(
                revision__comment__icontains="PIM Automated Ingest"
            )

    # Will take the form
    # {
    #   proj_description: {versions: [a, b, c]},
    #   ...
    # }

    # Handle new-only query
    if new_only:
        # Get distinct list of ProjectTable IDs in this query
        all_ids = list(
            set(
                [
                    int(project_id)
                    for project_id in all_versions_in_range.values_list(
                        "object_id", flat=True
                    )
                ]
            )
        )
        new_ids = []

        # Only take ids of projects first created after/on start_date
        for project_id in all_ids:
            project = ProjectTable.objects.get(id=project_id)
            first_version = Version.objects.get_for_object(project).last()
            if first_version.revision.date_created >= start_date:
                new_ids.append(project_id)

        all_versions_in_range = all_versions_in_range.filter(object_id__in=new_ids)

    all_projects_in_range = {}

    len_results = 0

    for version in all_versions_in_range:
        project = version.object

        if not project:
            # Project was deleted. Skip version.
            continue

        if project.proj_description is None:
            project_id = f"<Unnamed> ({project.pa_number})"
        else:
            project_id = f"{project.proj_description} ({project.pa_number})"

        # Handle initialization case when we have not yet seen this project
        if project_id not in all_projects_in_range:
            all_projects_in_range[project_id] = []

        all_projects_in_range[project_id].append(version)

        len_results += 1

        if MAX_N_RESULTS > 0 and len_results >= MAX_N_RESULTS:
            LOGGER.info(
                "Truncating results to first %d revisions for performance reasons",
                len_results,
            )
            break

    return all_projects_in_range
