from django.db import models


class OrgDataDropdownOptions(models.Model):
    """
    Schema of OrgDataDropdownOptionsTable, which determines Sector and Division
    dropdown options.
    """

    sector = models.CharField(max_length=64)
    division = models.CharField(max_length=64)

    class Meta:
        """ Meta of the OrgDataDropdownOptions class. """

        managed = True
        db_table = "org_data_dropdown_options"
        app_label = "tiering"
