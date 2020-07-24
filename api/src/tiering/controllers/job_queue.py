import django_rq
import requests
from datetime import timedelta, datetime
from score_calculator.utils.notification import send_email
from score_calculator.models import ProjectTable
from collections import defaultdict

functions = defaultdict(lambda: list())
scheduler = django_rq.get_scheduler("default")
jobs = scheduler.get_jobs()
map(lambda x: functions[x.project], jobs)


def enqueue_job(project, use_case="update"):
    now = datetime.now()
    scheduler = django_rq.get_scheduler("default")
    if not project in functions:
        # if project is not in queue
        if(use_case=="ingest)
            job = scheduler.enqueue_at(now + timedelta(hours=1), send_email, project, "ingest")
        else:    
            job = scheduler.enqueue_at(now + timedelta(hours=1), send_email, project, use_case)
    else:
        print("Got here")
        # clear all scheduled jobs for this project
        map(scheduler.cancel, filter(lambda x: x.project == project, jobs))
        if(use_case=="ingest)
            job = scheduler.enqueue_at(now + timedelta(hours=1), send_email, project, "ingest")
        # schedule with new time
        else:
            scheduler.enqueue_at(now + timedelta(hours=1), send_email, project)


def get_job():
    # returns a job
    queue = django_rq.get_queue()
    job = queue.enqueue(send_email, project)

