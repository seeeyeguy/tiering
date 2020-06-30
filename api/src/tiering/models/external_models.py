from django.db import models


class ExternalModel(models.Model):
    """An abstract base class for externally-sourced models."""

    class Meta:
        managed = False
        abstract = True  # automatically set to False when subclassed


class GCSDWHModel(ExternalModel):
    """A class specifically for data housed in GCS_DWH."""

    class Meta(ExternalModel.Meta):
        app_label = "gcsdwh"


class FCSTSIModel(ExternalModel):
    """A class for read-only data housed in ForecastSI (FCSTSI) data warehouse."""

    class Meta(ExternalModel.Meta):
        app_label = "fcstsi"


class QDWModel(ExternalModel):
    """A class for read-only data housed in Quality Data Warehouse (QDW)."""

    class Meta(ExternalModel.Meta):
        app_label = "qdw"
