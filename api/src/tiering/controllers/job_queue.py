from datetime import timedelta, datetime
import logging

# pylint: disable=no-name-in-module
from pyodbc import Error as pyodbc_error
import django_rq
from django_rq import job as job_decorator

from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.utils.notification import send_email
from tiering.utils.pmo_exception import PMOException

LOGGER = logging.getLogger(__name__)
FAILED_UPDATE_JOB_NAME = "retry_failed_update"
FAILED_INGEST_JOB_NAME = "retry_failed_ingest"


@job_decorator("default")
def send_email_wrapper(project_id):
    """
    Callable RQ task to get parameters in the right format before sending email

    Parameters:
        - project_id: project id for a specific Project in ProjectTable model
    """
    try:
        project = ProjectTable.objects.get(pk=project_id)
        LOGGER.info("Calling send_email for project %s...", project)

        success = send_email(project)

        if not success:
            # No recipient for email. Try again in 1 day.
            enqueue_job(
                project_id,
                delay=timedelta(days=1),
                job_function=send_email_wrapper,
                job_function_args={
                    "project_id": project_id,
                    "job_name": FAILED_UPDATE_JOB_NAME,
                },
            )

    except pyodbc_error as ex:
        sqlstate = ex.args[0]
        if sqlstate == "28000":
            LOGGER.info("GCS Connection failed: check password")
    except ProjectTable.DoesNotExist:
        raise PMOException("That project doesn't exist", status=500)


@job_decorator("default")
def retry_failed_ingest_email(project_id):
    """
    RQ job to retry failed ingest email.
    Queues up another instance of itself on failure.
    """

    try:
        project = ProjectTable.objects.get(pk=project_id)
        LOGGER.info("Calling send_email for project %s...", project)

        success = send_email(project, "ingest")

        if not success:
            # No recipient for email. Try again in 1 day.
            enqueue_job(
                project_id,
                delay=timedelta(days=1),
                job_function=retry_failed_ingest_email,
                job_function_args={
                    "project_id": project_id,
                    "job_name": FAILED_INGEST_JOB_NAME,
                },
            )

    except pyodbc_error as ex:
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

    Parameters:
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

    if project_id:
        scheduler.enqueue_at(
            scheduled_time, job_function, project_id, meta=job_function_args
        )
