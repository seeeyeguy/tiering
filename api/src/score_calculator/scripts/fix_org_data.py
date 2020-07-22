from score_calculator.models.ProjectTable import ProjectTable


def run():
    all_projects = list(ProjectTable.objects.all())
    count1 = 0
    count2 = 0
    for project in all_projects:
        if (
            project.division is not None
            and project.division == "Electronic Defense Solutions"
        ):
            count1 = count1 + 1
            project.division = "Defensive Solutions"
        if (
            project.division is not None
            and (project.division == "Commercial Solutions"
                 or project.division == "IPSA")
        ):
            count2 = count2 + 1
            project.division = "Geospatial"
        project.save()
    print("Total amount of changes: ", count1+count2)
    print("Total amount of Electronic Defense Solutions: ", count1)
    print("Total amount of Commercial Solutions and/or IPSA: ", count2)
run()
