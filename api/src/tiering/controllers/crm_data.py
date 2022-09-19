import os
from tiering.models.crm import CRM

STATUS_CODE_NAME = {
    "Active": "In Progress",
    "Inactive": [
        "Won",
        "No Bid / Abandoned by L3H",
        "Canceled by Customer",
        "Lost to Competitor",
        "Not Invited to Bid",
        "Lost Teaming Partner",
    ],
}


def get_if_crm_active(crm_id: str):
    """ Given some CRM ID, check if it exists in CRM
        and if so, if it is active.
        Returns content:
            - dict of format:
                {
                    is_active: Boolean,
                    is_active_locked: Boolean,
                }
    """

    # CRM does not work in test mode.
    if os.getenv("ENV") == "test":
        return {"is_active": None, "is_active_locked": False}

    crm_query = CRM.objects.filter(opportunity_id=crm_id)
    if crm_query.exists():
        crm_row = crm_query[0]

        for opportunity_status_option, opportunity_statuses in STATUS_CODE_NAME.items():
            if (
                crm_row.opportunity_status
                and crm_row.opportunity_status in opportunity_statuses
            ):
                mapped_opportunity_status = opportunity_status_option

        if mapped_opportunity_status == "Active":
            return {"is_active": True, "is_active locked": False}
        else:
            return {"is_active": False, "is_active_locked": True}

    return {"is_active": None, "is_active_locked": False}
