"""
Script to set the is_active field of Programs with
PA numbers starting with PD to False since it indicates
they are Proposals.
"""

import logging
from score_calculator.models.ProjectTable import ProjectTable

LOGGER = logging.getLogger(__name__)


def set_pd_programs_inactive():
    """
    Set Programs with PA numbers starting with PD as inactive.
    """

    rows_affected = ProjectTable.objects.filter(
        project_type="Pgm", is_active=True, pa_number__istartswith="PD"
    ).update(is_active=False)
    LOGGER.info("Programs with PA starting with PD set to inactive: %s", rows_affected)


def run():
    """
    Run script
    """

    LOGGER.info(
        "Launching script to set Programs with PA numbers starting with PD as inactive."
    )

    set_pd_programs_inactive()
