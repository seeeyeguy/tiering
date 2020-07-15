import django_rq
import requests
import time


def count_words_at_url(url):
    resp = requests.get(url)
    return len(resp.text.split())


def run():
    # push a job
    # takes function and arguments, as the two arguments
    django_rq.enqueue(count_words_at_url, "http://nvie.com")
    # returns a job
    queue = django_rq.get_queue()


def count_words_at_url(url):
    resp = requests.get(url)
    return len(resp.text.split())
