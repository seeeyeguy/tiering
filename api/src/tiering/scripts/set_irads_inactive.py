"""
Script to set IRADs is_active field to False since they won't
longer be a valid Tiering project type.
"""

import logging
from score_calculator.models.ProjectTable import ProjectTable

LOGGER = logging.getLogger(__name__)


def set_irads_inactive():
    """
    Set IRADs is_active field to False.
    """

    rows_affected = ProjectTable.objects.filter(project_type="IRAD").update(
        is_active=False
    )
    LOGGER.info("IRADs affected: %s", rows_affected)


def run():
    """
    Run script
    """

    LOGGER.info("Launching script to set IRADs is_active field to False.")

    set_irads_inactive()
