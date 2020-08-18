from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """ Custom user class for Tiering application """

    job_title = models.CharField(max_length=100, blank=True, null=True)
    segment = models.CharField(max_length=50, blank=True, null=True)

