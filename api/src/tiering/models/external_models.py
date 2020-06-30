from django.db import models


class ExternalModel(models.Model):
    """An abstract base class for externally-sourced models."""

    class Meta:
        managed = False
        abstract = True


class GCSDWHModel(ExternalModel):
    """A class specifically for data housed in GCS_DWH."""

    class Meta(ExternalModel.Meta):
        app_label = "gcsdwh"


class FCSTSIModel(ExternalModel):
    """A class for read-only data housed in ForecastSI (FCSTSI) data warehouse."""


class QDWModel(ExternalModel):
    """A class for read-only data housed in Quality Data Warehouse (QDW)."""
