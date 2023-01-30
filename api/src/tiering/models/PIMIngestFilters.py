from django.db import models


class PIMIngestFilters(models.Model):
    """
    Schema of the PIMIngestFilters table, which will hold the values for the PIMIngest
    filter constraints.
    """

    # Constraint values for each PIM Ingest filter.

    pim_filter = models.CharField(max_length=50)
    pim_filter_value = models.CharField(max_length=50)

    class Meta:
        """ Meta of the PIMIngestFilter class. """

        managed = True
        db_table = "pim_ingest_filters"
        app_label = "tiering"
