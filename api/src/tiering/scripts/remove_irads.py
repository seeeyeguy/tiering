"""
Script to remove IRADs from our database since they won't
longer be a valid Tiering project type.
"""

import logging
from score_calculator.models.ProjectTable import ProjectTable

LOGGER = logging.getLogger(__name__)


def remove_irads():
    """
    Remove all IRADs.
    """

    rows_affected, _ = ProjectTable.objects.filter(project_type="IRAD").delete()
    LOGGER.info("IRADs removed: %s", rows_affected)


def run():
    """
    Run script.
    """

    LOGGER.info("Launching script to remove IRADs from our database.")

    remove_irads()
