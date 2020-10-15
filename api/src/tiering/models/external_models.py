from django.db import models


class ExternalModel(models.Model):
    """An abstract base class for externally-sourced models."""

    class Meta:
        managed = False
        abstract = True  # automatically set to False when subclassed
        app_label = "tiering"


class GCSDWHModel(ExternalModel):
    """A class specifically for data housed in GCS_DWH."""

    class Meta(ExternalModel.Meta):
        abstract = True


class FCSTSIModel(ExternalModel):
    """A class for read-only data housed in ForecastSI (FCSTSI) data warehouse."""

    class Meta(ExternalModel.Meta):
        abstract = True


class QDWModel(ExternalModel):
    """A class for read-only data housed in Quality Data Warehouse (QDW)."""

    class Meta(ExternalModel.Meta):
        abstract = True

class PMEOMDWHModel(ExternalModel):
    """A class for read-only data housed in PMEO Metadata Warehouse."""

    class Meta(ExternalModel.Meta):
        abstract = True

class CRMModel(ExternalModel):
    """A class for read-only CRM ata housed in FDW Warehouse."""

    class Meta(ExternalModel.Meta):
        abstract = True
