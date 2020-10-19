# pylint: disable=R0201 # Unused self variable
import os
from tiering.models.external_models import (
    ExternalModel,
    GCSDWHModel,
    PMEOMDWHModel,
    CRMModel,
)


class ReadOnlyRouter:
    """A router object to decide which database to use for a given operation.
    This can be easily extended to handle other external read-only sources."""

    def db_for_read(self, model, **hints):
        """Select source DB for read."""
        if issubclass(model, ExternalModel):
            if issubclass(model, GCSDWHModel):
                return "gcsdwh"
            if issubclass(model, PMEOMDWHModel):
                return "pmeomdwh"
            if issubclass(model, CRMModel):
                return "crm"
            return "support"
        return "default"

    def db_for_write(self, model, **hints):
        """Select source DB for write."""
        if issubclass(model, ExternalModel):
            return None
        return "default"

    def allow_relation(self, obj1, obj2, **hints):
        """Disallow foreign key linkage for external models."""
        return isinstance(obj1, ExternalModel) == isinstance(obj2, ExternalModel)

    def allow_migrate(self, db, app_label, model_name=None, **hints):
        """Only migrate the default (local) DB."""
        # @TODO: fix this app_label in a way that allows tiering to use two or more
        # DBs (external and internal) seamlessly and w/o crashing everything
        if os.getenv("ENV") == "test":
            return True

        if app_label == "support":
            return False
        return db == "default"
