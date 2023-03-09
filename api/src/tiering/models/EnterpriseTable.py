from django.db import models


class EnterpriseTable(models.Model):
    """
    Schema of the EnterpriseTable table, which holds the data for all
    Enterprise Records.
    """

    etr_number = models.CharField(max_length=50, null=True)
    etr_name = models.CharField(max_length=256)
    etr_tier = models.IntegerField(null=True)
    etr_is_active = models.BooleanField(default=True)
    etr_division = models.CharField(max_length=128)
    etr_sector = models.CharField(max_length=128)
    etr_segment = models.CharField(max_length=128)
    etr_last_edited_at = models.DateTimeField(auto_now=True)
    etr_last_edited_by = models.CharField(max_length=128)
    etr_comments = models.TextField(blank=True)

    class Meta:
        """ Meta of the EnterpriseTable class. """

        managed = True
        db_table = "enterprise_table"
        app_label = "tiering"
