from score_calculator.models.ProjectTable import ProjectTable


def run():
    all_projects = list(ProjectTable.objects.all())

    for project in all_projects:
        if (
            project.override_tier is not None
            and project.override_tier != project.calculated_tier
        ):
            project.final_tier = project.override_tier
        else:
            project.final_tier = project.calculated_tier

        project.save()
