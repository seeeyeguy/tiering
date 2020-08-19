from score_calculator.models.ProjectTable import ProjectTable


def run():
    all_projects = ProjectTable.objects.all()
    without_pa = all_projects.filter(pa_number=None, is_active=True)

    print("---------- Initial -----------")
    print(f"| # Total Projects: \t{len(all_projects)}")
    print(f"| # Active && PA = None: \t{len(without_pa)}")

    for project in without_pa:
        project.is_active = False
        project.save_without_date_update()

    all_projects = ProjectTable.objects.all()
    without_pa = all_projects.filter(pa_number=None, is_active=True)

    print("|\n--- After Marking Inactive ---")
    print(f"| # Total Projects: \t{len(all_projects)}")
    print(f"| # Active && PA = None: \t{len(without_pa)}")
    print("------------------------------")
