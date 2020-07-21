import django_rq
import requests
from datetime import timedelta
from score_calculator.utils.notification import send_email


def enqueue_job(project):
    # push a job
    # takes function and arguments, as the two arguments

    scheduler = django_rq.get_scheduler("default")
    # if project is not in queue
    # Sets to an hour after it is enqueued
    job = scheduler.enqueue_at(timedelta(hours=1), send_email, project)


def get_job():
    # returns a job
    queue = django_rq.get_queue()
    job = queue.enqueue(send_email, project)

