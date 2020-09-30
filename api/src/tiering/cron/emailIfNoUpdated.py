from datetime import timedelta, datetime
import logging
import pyodbc
from pytz import UTC

from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.notification import send_email
from tiering.utils.pmo_exception import PMOException

LOGGER = logging.getLogger(__name__)


def email_if_no_updates_in_last_year(project):
    """
    Check if project in question has been updated in last year, and if 
    not send a reminder update to any PM/CM that it needs an update.
    If any updates have occured, this function executes without doing
    anything.

    Parameters:
        - project: Which ProjectTable element to check for updates
    """
    try:
        ONE_YEAR_AGO = UTC.localize(datetime.now() - timedelta(days=365))

        if project.is_active and (project.last_edited_at) >= ONE_YEAR_AGO:
            # Do nothing, project was updated, we're good
            LOGGER.info("NO-OP - %s has been updated in last year.", project)
        elif project.is_active:
            # No updates, so send them another email
            LOGGER.info("EMAIL - %s has NOT been updated in last year.", project)
            send_email(project, "request_update")
        else:
            LOGGER.info("NO-OP - %s is inactive.", project)

    except pyodbc.Error as ex:
        sqlstate = ex.args[0]
        if sqlstate == "28000":
            LOGGER.info("GCS Connection failed: check password")
    except ProjectTable.DoesNotExist:
        raise PMOException("That project doesn't exist", status=500)


def run():
    """ Send emails for all active projects that have not been
        updated in the last year. """
    for project in ProjectTable.objects.all():
        email_if_no_updates_in_last_year(project)
