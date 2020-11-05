from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.tiering_calculation import calculate_tiering


def run():
    """ Recalculate results for all projects """

    for project in ProjectTable.objects.all():
        calculate_tiering(project, save=True, save_without_tracking_update=True)

