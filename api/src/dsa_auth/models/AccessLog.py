from django.db import models
from django.contrib.auth.signals import (
    user_logged_in,
    user_logged_out,
    user_login_failed,
)
from django.dispatch import receiver


class AccessLog(models.Model):
    """
    Represents a access log entry that records the access request,
    the source ip and the userName of the user making the access
    request.
    """

    action = models.CharField(max_length=64)
    ip = models.GenericIPAddressField(null=True, default=None)
    userName = models.CharField(max_length=256, null=True)
    date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.action} - {self.userName} - {self.ip} - {self.date}"

    class Meta:
        managed = True
        app_label = "dsa_auth"
        db_table = "additional_access_log"


@receiver(user_logged_in)
def user_logged_in_callback(sender, request, user, **kwargs):
    """
    Callback function that registers a user login action on the
    AccessLog table once a user_logged_in signal is received.
    """

    ip = request.META.get("REMOTE_ADDR")
    AccessLog.objects.create(
        action="user_logged_in", ip=ip, userName=getattr(user, "userName", None)
    )


@receiver(user_logged_out)
def user_logged_out_callback(sender, request, user, **kwargs):
    """
    Callback function that registers a user logout action on the
    AccessLog table once a user_logged_out signal is received.
    """

    ip = request.META.get("REMOTE_ADDR")
    AccessLog.objects.create(
        action="user_logged_out", ip=ip, userName=getattr(user, "userName", None)
    )


@receiver(user_login_failed)
def user_login_failed_callback(sender, credentials, **kwargs):
    """
    Callback function that registers a user login failed action on the
    AccessLog table once a user_logged_failed signal is received.
    """

    AccessLog.objects.create(
        action="user_login_failed", userName=credentials.get("userName", None)
    )
