from django.contrib.auth.models import User
from django.db import models

class AdditionalUserInfo(models.Model):
    # The user this is data for
    user = models.ForeignKey(User, on_delete=models.CASCADE) 

    # Additional data stored below
    job_title = models.CharField(max_length=50, db_column="job_title")
    segment = models.CharField(max_length=50, db_column="segment")
    # member_of to be stored as str repr of JSON
    member_of = models.TextField(db_column="member_of")

    class Meta:
        managed = True
        app_label = "dsa_auth"
        db_table = "additional_user_info"


    def __str__(self):
        if self.user:
            return "<AdditionalUserInfo: %s>" % self.user.email
        else:
            return "<AdditionalUserInfo: UnregisteredUser>"