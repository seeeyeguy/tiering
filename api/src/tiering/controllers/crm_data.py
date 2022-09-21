import logging
from tiering.models.crm import CRM

LOGGER = logging.getLogger(__name__)

STATUS_CODE_NAME = {
    "Active": "In Progress",
    "Inactive": [
        "Won",
        "No Bid / Abandoned by L3H",
        "Abandoned by Harris",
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

    crm_row = CRM.objects.filter(opportunity_id=crm_id).order_by("modified_date").last()
    if crm_row:
        mapped_opportunity_status = None

        for opportunity_status_option, opportunity_statuses in STATUS_CODE_NAME.items():
            if (
                crm_row.opportunity_status
                and crm_row.opportunity_status in opportunity_statuses
            ):
                mapped_opportunity_status = opportunity_status_option
                LOGGER.info(
                    "\n\n\nMapped Opportunity Status: %s", mapped_opportunity_status
                )

        if mapped_opportunity_status == "Inactive":
            return {"is_active": False, "is_active_locked": True}

    return {"is_active": True, "is_active_locked": False}
