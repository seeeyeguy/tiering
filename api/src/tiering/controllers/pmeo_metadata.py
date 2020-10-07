import os
from tiering.models.pmeomdwh import PMEOMDWHMapping


def get_if_pa_active(pa_number: str, segment: str):
    """ Given some PA Number & Segment, check if it exists in PMEO MD
        and if so, if it is active.
        Returns content:
            - dict of format:
                {
                    is_active: Boolean,
                    is_active_locked: Boolean,
                }
    """

    # PMEO MD does not work in test mode.
    if os.getenv("ENV") == "test":
        return {"is_active": None, "is_active_locked": False}

    pmeo_query = PMEOMDWHMapping.objects.filter(project_id=pa_number, segment=segment)
    if pmeo_query.exists():
        # So far every entry only has 1 PA
        # If this ever changes Tiering might be in trouble.
        pmeo_row = pmeo_query[0]

        # pmeo_row.project_status is in ['active', 'inactive']
        return {
            "is_active": pmeo_row.project_status == "active",
            "is_active_locked": True,
        }
    else:
        return {"is_active": None, "is_active_locked": False}

