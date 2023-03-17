from django.db import models
from tiering.models.EnterpriseTiering import EnterpriseTiering


class EnterprisePAMapping(models.Model):
    """
    Schema of the EnterprisePAMapping table that links ETR IDs with their
    corresponding PA Numbers.
    """

    etr_number = models.ForeignKey(
        EnterpriseTiering, on_delete=models.CASCADE, to_field="etr_number"
    )
    pa_number = models.CharField(max_length=50)
    program_name = models.CharField(max_length=100)
    program_in_tiering = models.BooleanField()

    class Meta:
        """ Meta of the EnterprisePAMapping class. """

        managed = True
        db_table = "enterprise_pa_mapping"
        app_label = "tiering"
