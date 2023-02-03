import logging

from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.tiering_calculation import (
    calculate_tiering,
    save_tiering,
    set_calculation_results,
)

LOGGER = logging.getLogger(__name__)


def run():
    """ Recalculate results for all projects """

    try:
        for project in ProjectTable.objects.all():
            results = calculate_tiering(project)
            project = set_calculation_results(project, results)
            save_tiering(project, save_without_tracking_update=True)

    except (IndexError, TypeError, Exception) as exc:
        LOGGER.error(
            "An error occurred: %s, while recalculating all tiering projects.", exc
        )
