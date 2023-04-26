from django.db import models


class PMEOMDTieringMapping(models.Model):
    """Schema of PMEOMDTieringMappingTable, which maps PMEO
    values to Tiering UI values. """

    pmeo_field = models.CharField(max_length=64)
    pmeo_value = models.TextField(max_length=64)
    tiering_ui_value = models.TextField(max_length=64)

    class Meta:
        """ Meta of the PMEOMDTieringMapping class. """

        managed = True
        db_table = "pmeomd_tiering_mapping"
        app_label = "tiering"
