from django.urls import path, include


def path_generator(url, obj, name):
    return path("v1/" + url, obj, name=name)
