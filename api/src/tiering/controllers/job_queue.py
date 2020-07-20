import django_rq
import requests
import time
from score_calculator.utils.notification import send_email


def count_words_at_url(url):
    resp = requests.get(url)
    return len(resp.text.split())


def enqueue_job(project):
    # push a job
    # takes function and arguments, as the two arguments
    # django_rq.enqueue(count_words_at_url, "http://nvie.com")

    scheduler = django_rq.get_scheduler("default")
    job = scheduler.enqueue_at(datetime(2020, 10, 10), send_email, project)
    schdule_times = time + 60


def get_job():
    # returns a job
    queue = django_rq.get_queue()

