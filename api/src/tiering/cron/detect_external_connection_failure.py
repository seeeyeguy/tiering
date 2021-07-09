import logging
import json

from django.db.models import Q
from tiering.utils.connection_utils import get_connections_status, FAILED_STATUS
from tiering.models.EmailLog import EmailLog
from tiering.settings import DEV_ENGINEERS
from score_calculator.utils.notification import send_email


LOGGER = logging.getLogger(__name__)


def restoration_email_should_be_sent():
    """ Evaluates the EmailLog table and determines
        if a restoration email should be sent.

        Accepts:
        * None
        Returns:
        * True if the latest email that was sent was a connection_failure
        email, False otherwise.
    """

    try:
        # Get the latest succesful email sent
        # that was either a connection_failure
        # or a connection_restored email.
        latest_connection_email = (
            EmailLog.objects.filter(
                Q(email_succeeded=True),
                Q(case="connection_failure") | Q(case="connection_restored"),
            )
            .order_by("-date_sent")
            .first()
        )

        return (
            latest_connection_email
            and latest_connection_email.case == "connection_failure"
        )

    except Exception:
        # This will fail on the initial time that it is called
        # without neither connection_failure or connection_restored
        # email being sent. Just continue and send a False answer to
        # the calling function.
        pass

    return False


def run():
    """ This script will check for connection failures
        to the external databases used by Tiering and will
        send an email when one is detected.
    """

    try:

        # Get connections and their status
        connections = get_connections_status()

        # Construct email list from the DEV_ENGINEERS env
        # variable
        email_list = json.loads(DEV_ENGINEERS)

        # Will hold a list of objects with the names of the
        # connections that have a FAILED_STATUS and the error
        # associated with the failure.
        failed_connections = []

        # Loop though the fetched connections
        for conn, metadata in connections.items():

            # If the status reports a failure append to
            # failed_connections list.
            if metadata["status"] == FAILED_STATUS:
                failed_connections.append(
                    {"connection": conn, "error": metadata["error"]}
                )

        # If any failed connections are found send
        # a connection_failure email
        if failed_connections:

            # Construct the message details for the
            # connection_failure email
            message_details = """The connection(s) that failed and
the error(s) that occurred:
                          """
            # Counter of the connection being detailed
            conn_num = 1
            for f_conn in failed_connections:
                message_details = f"""
{message_details}\n{conn_num})Connection: {f_conn['connection']}\nError: {f_conn['error']}
"""
                # Increase counter
                conn_num = conn_num + 1

            LOGGER.info("Sending connection_failure email.")

            # Send the connection_failure email
            send_email(
                None,
                use_case="connection_failure",
                TO=email_list,
                force_send_email=False,
                message_details=message_details,
            )

        # Connection might have been restored and that is
        # why failed_connections is empty.
        else:

            # Check if a connection_restored email should be sent:
            if restoration_email_should_be_sent():

                LOGGER.info("Sending connection_restored email.")

                # Send the connection_restored email
                send_email(
                    None,
                    use_case="connection_restored",
                    TO=email_list,
                    force_send_email=False,
                )

    except Exception as exc:
        LOGGER.error("%s", exc)
