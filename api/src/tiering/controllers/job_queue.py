import logging
import django_rq
import requests
from datetime import timedelta, datetime
from score_calculator.utils.notification import send_email
from score_calculator.models.ProjectTable import ProjectTable
from collections import defaultdict
from django_rq import job
from tiering.utils.pmo_exception import PMOException

LOGGER = logging.getLogger(__name__)

functions = defaultdict(lambda: list())
scheduler = django_rq.get_scheduler("default")
jobs = scheduler.get_jobs()
map(lambda x: functions[x.project], jobs)


@job
def send_email_wrapper(project_id):
    try:
        LOGGER.info("Calling send_email for project")
        project = ProjectTable.objects.get(pk=project_id)
        send_email(project)
    except:
        raise PMOException("That project doesn't exist")


def enqueue_job(project):
    now = datetime.now()
    scheduler = django_rq.get_scheduler("default")
    if not project in functions:
        # if project is not in queue
        LOGGER.info(f"Putting job for Project {project} in queue")
        job = scheduler.enqueue_at(
            now + timedelta(minutes=1), send_email_wrapper, project
        )
    else:
        # clear all scheduled jobs for this project
        map(scheduler.cancel, filter(lambda x: x.project == project, jobs))
        # schedule with new time
        LOGGER.info(f"Updating timer for job to send email for {project}")
        scheduler.enqueue_at(
            now + timedelta(minutes=1), send_email_wrapper, args=[project]
        )


def get_job():
    # returns a job
    queue = django_rq.get_queue()
    job = queue.enqueue(send_email, project)

