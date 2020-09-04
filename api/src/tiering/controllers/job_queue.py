from collections import defaultdict
from datetime import timedelta, datetime
import logging
import pyodbc
import requests

import django_rq
from django_rq import job as job_decorator
from rq.job import Job
from rq.registry import ScheduledJobRegistry
from rq.registry import StartedJobRegistry

from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.notification import send_email
from tiering.utils.pmo_exception import PMOException

LOGGER = logging.getLogger(__name__)


@job_decorator("default")
def send_email_wrapper(project_id):
    """
    Callable RQ task to get parameters in the right format before sending email 

    Variable: 
    project_id: project id for a specific Project in ProjectTable model
    """
    try:
        project = ProjectTable.objects.get(pk=project_id)
        LOGGER.info("Calling send_email for project %s...", project)

        success = send_email(project)

        if not success:
            # No recipient for email. Try again in 30 days.
            enqueue_job(
                project_id, delay=timedelta(days=30), job_function=send_email_wrapper
            )
        else:
            # We sent an email. Check in 30d if the project
            # has been updated, and if not email them again.
            enqueue_job(
                project_id,
                delay=timedelta(days=30),
                job_function=email_if_no_updates,
                job_function_args={
                    "project_id": project_id,
                    "original_last_edited_time": project.last_edited_at,
                },
            )

    except pyodbc.Error as ex:
        sqlstate = ex.args[0]
        if sqlstate == "28000":
            LOGGER.info("GCS Connection failed: check password")
    except ProjectTable.DoesNotExist:
        raise PMOException("That project doesn't exist", status=500)


job_decorator("default")


def email_if_no_updates(project_id, original_last_edited_time):
    """
    Job which checks if a Project has been updated since a given time.
    If the project has *not* been updated since then, it is assumed
    that another email is necessary (as perhaps the recipient forgot
    to take action).
    If any updates have occured, this job executes without doing
    anything.

    Parameters:
        - project_id: Which ProjectTable element to check for updates
        - original_last_edited_time: The last_edited_at value at time
            of job enqueue (to compare against later)
    """
    try:
        project = ProjectTable.objects.get(pk=project_id)
        LOGGER.info("Checking if project %s has been updated...", project)

        if project.last_edited_at > original_last_edited_time:
            # Do nothing, project was updated, we're good
            pass
        else:
            # No updates, so send them another email
            enqueue_job(
                project_id, delay=timedelta(hours=1), job_function=send_email_wrapper
            )

            enqueue_job(project_id, delay="30d")

    except pyodbc.Error as ex:
        sqlstate = ex.args[0]
        if sqlstate == "28000":
            LOGGER.info("GCS Connection failed: check password")
    except ProjectTable.DoesNotExist:
        raise PMOException("That project doesn't exist", status=500)


def enqueue_job(
    project_id,
    delay=timedelta(hours=1),
    job_function=send_email_wrapper,
    job_function_args=None,
):
    """
    Enqueues job in scheduler.
    If job exists, it deletes it then, queues another job for the scheduled time

    Arguments:
        - project_id <int>: Project ID for a specific Project in ProjectTable model
        - delay <timedelta>: Delay to wait before executing the job
            - Default value: timedelta(hours=1) (1 hour)
        - job_function <redis job function>: Function for job to execute after delay
        - job_function_args <dict>: Arguments for job function.
            - Default value: {"project_id": project_id}

    """

    scheduler = django_rq.get_scheduler("default")
    jobs = scheduler.get_jobs()
    for job in jobs:
        if job.meta["project_id"] == project_id:
            job.delete()

    LOGGER.info(
        "Enqueuing job (%s) for project with ID %s...", job_function, project_id
    )

    scheduled_time = datetime.now() + delay

    if job_function_args is None:
        job_function_args = {"project_id": project_id}

    scheduler.enqueue_at(
        scheduled_time, job_function, project_id, meta=job_function_args
    )
