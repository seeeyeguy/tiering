from django.db import models


class CRMTieringMapping(models.Model):
    """ Schema of the CRMTieringMapping table, which maps CRM values
        to Tiering UI values. """

    crm_field = models.CharField(max_length=50)
    crm_value = models.TextField()
    tiering_ui_value = models.TextField()

    class Meta:
        """ Meta of the CRMTieringMapping class. """

        managed = True
        db_table = "crm_tiering_mapping"
        app_label = "tiering"
