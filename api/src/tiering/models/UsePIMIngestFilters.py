from django.db import models


class UsePIMIngestFilters(models.Model):
    """
    Schema of the UsePIMIngestFilters table, which will hold the boolean values for the
    PIMIngest filter constraints to determine whether the filters should be used or not.
    """

    # Booleans for each PIM Ingest filter.
    pim_filter = models.CharField(max_length=50)
    use_pim_filter = models.BooleanField(default=True)

    class Meta:
        """ Meta of the UsePIMIngestFilters class. """

        managed = True
        db_table = "use_pim_ingest_filters"
        app_label = "tiering"
