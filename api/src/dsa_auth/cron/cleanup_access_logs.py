import logging
from django.db import transaction
from dsa_auth.models import AccessLog

LOGGER = logging.getLogger(__name__)

RECORD_LIMIT = 20000

# Minimum number of records that will be deleted
# once the RECORD_LIMIT is reached.
MINIMUM_DELETION = 1000


def run():
    """
    This script is is charge of cleaning up the AccessLog when the log exceeds
    the 20,000 record limit.
    """

    # Get the Access Logs
    access_logs = AccessLog.objects.all()

    # If access logs are found proceed with evaluating further
    if access_logs:

        # Get a list ids of the access log entries after ordering them by date
        access_logs_ids = access_logs.order_by("date").values_list("id", flat=True)

        # Calculate the number of logs
        num_logs = len(access_logs_ids)

        # if the amount of records
        if num_logs >= RECORD_LIMIT:

            # Calculate the number of logs that exceed the RECORD_LIMIT
            exceeding_entries = num_logs - RECORD_LIMIT

            # Calculate the number of entries to delete
            num_of_entries_to_delete = MINIMUM_DELETION + exceeding_entries

            for i in range(0, num_of_entries_to_delete):

                # Fetch the id of the entyr that will be deleted
                id_to_delete = access_logs_ids[i]
                try:
                    with transaction.atomic():
                        AccessLog.objects.filter(id=id_to_delete).delete()
                        LOGGER.info("Deleted AccessLog entry with id: %s", id_to_delete)
                except Exception:
                    LOGGER.error(
                        "Failed to delete the Access Log record with id: %s",
                        id_to_delete,
                    )
