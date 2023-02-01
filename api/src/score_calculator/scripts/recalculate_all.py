from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.tiering_calculation import calculate_tiering, save_tiering


def run():
    """ Recalculate results for all projects """

    for project in ProjectTable.objects.all():
        results = calculate_tiering(project)
        project.risk = results["risk"]
        project.impact = results["impact"]
        project.combined_score = results["combined_score"]
        project.calculated_tier = results["calculated_tier"]
        project.final_tier = results["final_tier"]
        project.auto_tier = results["auto_tier"]

        save_tiering(project, save_without_tracking_update=True)
