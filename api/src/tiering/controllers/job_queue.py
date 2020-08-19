import logging
import django_rq
import requests
from datetime import timedelta, datetime
from score_calculator.utils.notification import send_email
from score_calculator.models.ProjectTable import ProjectTable
from collections import defaultdict
from django_rq import job as job_decorator
from tiering.utils.pmo_exception import PMOException
from rq.job import Job
from rq.registry import ScheduledJobRegistry
from rq.registry import StartedJobRegistry

LOGGER = logging.getLogger(__name__)


@job_decorator("default")
def send_email_wrapper(project_id):
    """
    Callable RQ task to get parameters in the right format before sending email 

    Variable: 
    project_id: project id for a specific Project in ProjectTable model
    """
    try:
        LOGGER.info("Calling send_email for project")
        project = ProjectTable.objects.get(pk=project_id)
        send_email(project)
    except:
        raise PMOException("That project doesn't exist")


def enqueue_job(project_id):
    """ 
    Enqueues job in scheduler.
    If job exists, it deletes it then, queues another job for the scheduled hour 

    Variable:
    project_id: project id for a specific Project in ProjectTable model 

    """
    now = datetime.now()
    scheduler = django_rq.get_scheduler("default")
    jobs = scheduler.get_jobs()
    for job in jobs:
        if job.meta["project_id"] == project_id:
            job.delete()

    LOGGER.info(f"Putting job for Project {project_id} in queue")
    task = scheduler.enqueue_at(
        now + timedelta(hours=1),
        send_email_wrapper,
        project_id,
        meta={"project_id": project_id},
    )


def get_job():
    # returns a job
    queue = django_rq.get_queue()
    job = queue.enqueue(send_email, project)


def clear_scheduled_jobs():
    # Delete any existing jobs in the scheduler when the app starts up
    for job in scheduler.get_jobs():
        log.debug("Deleting scheduled job %s", job)
        job.delete()

