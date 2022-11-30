from django.db import models


class PMEOMDTieringMapping(models.Model):
    """Schema of PMEOMDTieringMappingTable, which maps CRM
    values to Tiering UI values. """

    pmeo_field = models.CharField(max_legnth=50)
    pmeo_value = models.TextField()
    tiering_ui_value = models.TextField

    class Meta:
        """ Meta of the PMEOMDTieringMapping class. """

        managed = True
        db_table = "pmeomd_tiering_mapping"
        app_label = "tiering"
