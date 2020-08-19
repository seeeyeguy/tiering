"""
This script will provide division fixes for the projects. It was found that
'Electronic Defense Solutions' should be 'Defensive Solutions' and that 
either 'Commercial Solutions' or 'IPSA' should be 'Geospatial'.
"""
from score_calculator.models.ProjectTable import ProjectTable


def run():
    #Obtains all projects from the database
    all_projects = list(ProjectTable.objects.all())
    # Keeps count of the 'Electronic Defense Solutions' found
    count1 = 0
    # Keeps count of the 'Commercial Solutions' and/or 'IPSA' found
    count2 = 0
    for project in all_projects:
        # Check if it contains 'Electronic Defense Solutions' on its division
        if (
            project.division is not None
            and project.division == "Electronic Defense Solutions"
        ):
            count1 = count1 + 1
            project.division = "Defensive Solutions"
        # Check if it contains 'Commercial Solutions' or 'IPSA' on its division
        if (
            project.division is not None
            and (project.division == "Commercial Solutions"
                 or project.division == "IPSA")
        ):
            count2 = count2 + 1
            project.division = "Geospatial"
        # Save modifications on the database
        project.save_without_date_update()
        
    print("Total amount of changes: ", count1+count2)
    print("Total amount of Electronic Defense Solutions: ", count1)
    print("Total amount of Commercial Solutions and/or IPSA: ", count2)
