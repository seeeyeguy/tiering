import logging
import django_rq
import requests
from datetime import timedelta, datetime
from score_calculator.utils.notification import send_email
from score_calculator.models.ProjectTable import ProjectTable
from collections import defaultdict
from django_rq import job
from tiering.utils.pmo_exception import PMOException
from django_rq.management.commands import rqscheduler

LOGGER = logging.getLogger(__name__)

functions = list()
scheduler = django_rq.get_scheduler("default")
jobs = scheduler.get_jobs()
# map(lambda x: functions[x.name], jobs)
map(lambda x: functions[x.project].append(x.meta.get("args")), jobs)


@job
def send_email_wrapper(project_id):
    try:
        functions.remove(project_id)
        LOGGER.info("Calling send_email for project")
        project = ProjectTable.objects.get(pk=project_id)
        send_email(project)
    except:
        raise PMOException("That project doesn't exist")


def enqueue_job(project):
    now = datetime.now()
    scheduler = django_rq.get_scheduler("default")
    # print(current_job())
    print(scheduler.__dict__)
    print(jobs)
    print(functions)
    functions.append(project)
    if not project in functions:
        # if project is not in queue
        LOGGER.info(f"Putting job for Project {project} in queue")
        functions.append(project)
        job = scheduler.enqueue_at(
            now + timedelta(minutes=1), send_email_wrapper, project
        )
    else:
        # clear all scheduled jobs for this project
        map(scheduler.cancel, filter(lambda x: x.project == project, jobs))
        # schedule with new time
        LOGGER.info(f"Updating timer for job to send email for {project}")
        scheduler.enqueue_at(now + timedelta(minutes=1), send_email_wrapper, project)


def get_job():
    # returns a job
    queue = django_rq.get_queue()
    job = queue.enqueue(send_email, project)


def clear_scheduled_jobs():
    # Delete any existing jobs in the scheduler when the app starts up
    for job in scheduler.get_jobs():
        log.debug("Deleting scheduled job %s", job)
        job.delete()


class Command(rqscheduler.Command):
    def handle(self, *args, **kwargs):
        # This is necessary to prevent dupes
        clear_scheduled_jobs()
        enqueue_job(*args)
        super(Command, self).handle(*args, **kwargs)

