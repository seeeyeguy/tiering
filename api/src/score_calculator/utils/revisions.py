import logging

from reversion.models import Version
from reversion.models import Revision

from score_calculator.models.ProjectTable import ProjectTable

# To Do: Actually fix these issues
# pylint: disable=R1702 # too many nested blocks
# pylint: disable=R0912 # too many branches


LOGGER = logging.getLogger(__name__)


def convert_revision_to_json_serializable(rev):
    """ Converts a Revision object to a JSON serializable
        format expected by the Web UI """
    version = Version.objects.get(id=rev.id)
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
    start_date, end_date, new_only=False, source="ALL", MAX_N_RESULTS=300
):
    """ Helper for datebound queries. Returns a list of programs
        that have changed over a date range and revision lists for
        each of them.

        Pass in `True` for the optional parameter `new_only` if you
        are only looking for programs created in this daterange.

        Pass in 0 or a negative number for MAX_N_RESULTS to disable

        limiting result count """

    all_revisions_in_range = Revision.objects.filter(
        date_created__range=(start_date, end_date)
    )

    if source != "ALL":
        if source == "PIM":
            all_revisions_in_range = all_revisions_in_range.filter(
                comment__icontains="PIM Automated Ingest"
            )

        elif source == "USER":
            all_revisions_in_range = all_revisions_in_range.exclude(
                comment__icontains="PIM Automated Ingest"
            )

    # Will take the form
    # {
    #   proj_description: {revisions: [a, b, c]},
    #   ...
    # }

    all_projects_in_range = {}

    len_results = 0

    for revision in all_revisions_in_range:
        project = Version.objects.get(id=revision.id).object

        if not project:
            # Project was deleted. Skip revision.
            continue

        if project.proj_description is None:
            project_id = f"<Unnamed> ({project.pa_number})"

        project_id = f"{project.proj_description} ({project.pa_number})"

        # Handle initialization case when we have not yet seen this project
        if project_id not in all_projects_in_range.keys():
            all_projects_in_range[project_id] = []

        # Append this revision to its project
        all_projects_in_range[project_id].append(revision)

        len_results += 1

        if MAX_N_RESULTS > 0:
            if len_results >= MAX_N_RESULTS and not new_only:
                LOGGER.info(
                    "Truncating results to first %d revisions for performance reasons",
                    len_results,
                )
                break

    if new_only:
        len_results = 0
        filtered_results = {}
        for project_id in all_projects_in_range:
            # Verify that this project wasn't created before `start_date`
            is_new = True
            project = Version.objects.get(id=revision.id).object
            all_project_versions = Version.objects.get_for_object(project)

            for version in all_project_versions:
                if version.revision.date_created < start_date:
                    is_new = False
                    break

            if is_new:
                filtered_results[project_id] = all_projects_in_range[project_id]

                len_results += len(all_projects_in_range[project_id])

                if MAX_N_RESULTS > 0:
                    if len_results >= MAX_N_RESULTS:
                        LOGGER.info(
                            "Truncating results to first %d revisions for\
                                performance reasons",
                            len_results,
                        )
                        break

        return filtered_results

    return all_projects_in_range
