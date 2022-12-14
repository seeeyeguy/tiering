from django.db import models


class EmailSettings(models.Model):
    """
    Schema of the EmailSettings table, which determines whether emails are sent to
    certain roles.
    """

    email_type = models.CharField(max_length=50)
    role = models.CharField(max_length=50)
    send_email_to_role = models.BooleanField(default=False)

    class Meta:
        """ Meta of the EmailSettings class. """

        managed = True
        db_table = "email_settings"
        app_label = "tiering"
