from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from os import getenv
import logging
import smtplib

from tiering.settings import SERVER, FROM, PORT
from tiering.models.EmailLog import EmailLog
from tiering.utils.email_utils import (
    get_program_manager_email_list as getpm,
    get_contract_manager_email_list as getcm,
)
from tiering.utils.pmo_exception import PMOException


LOGGER = logging.getLogger(__name__)


def send_email(project, use_case="update", TO=None, force_send_email=False):
    """
    SendEmail function is used to send email to program managers if any change
    is made in tiering system
    Parameters:
        - project <ProjectTable>: Model object of project email is about
        - use_case <string>: Variable to specify different templates depending
                    on the use case. Possible values are "update" (default),
                    "ingest", or "request_update".
        - TO <list> or None: Recipient list. If None provided reach out to
                    GCS DWH to determine recipients. If something provided as
                    parameter use that instead verbatim. Used for testing.
        - force_send_mail <bool>: If passed True, short-circuit the logic
                    that prevents mail being sent outside of prod configuration.
                    Used for testing.
    Return value(s):
        - Case email was sent: True
        - Case no recipients found: False
    """

    ENV = getenv("ENV", "test")
    MODE = getenv("MODE", "dev")

    # Some simple checks of how the function is being invoked to avoid wierd behavior.
    if MODE == "prod" and force_send_email and TO:
        raise PMOException(
            "User Error: send_email should not be used"
            + " with force_send_email=True and fixed TO parameters in production!",
            status=400,
        )
    if MODE == "dev" and force_send_email and not TO:
        raise PMOException(
            "User Error: send_email should not be used"
            + " with force_send_email=True and real PM/CM recipients in dev!",
            status=400,
        )

    # Concat the lists so everyone gets notified at the same time; A list of
    # recipients is required by the SMTP library
    if TO is None:
        TO: list = getpm(project.pa_number) + getcm(project.pa_number)

    # Stakeholders requested noop on empty recipient list
    if not TO:
        EmailLog.objects.create(
            recipients=str(TO),
            email_succeeded=False,
            case=use_case,
            project=project,
            pa_number=project.pa_number,
        )
        return False

    # Expected format for `TO` is "email1, email2, email3..."
    TO = ", ".join(TO)
    CC = ["SAS_Offer_Mgmt@l3harris.com"]
    TIME = project.last_edited_at.strftime("%m/%d/%Y at %I:%M:%S %p")
    NAME = project.proj_description or "(Unnamed)"

    message = MIMEMultipart("alternative")
    message["From"] = FROM
    message["To"] = TO
    message["Cc"] = ", ".join(CC)

    url = f"https://uspby1lnhdped04.gcsd.harris.com:40000/score-calculator/{project.id}"

    # If use case is update in tiering then send specific template to program managers
    if use_case == "update":
        message[
            "Subject"
        ] = f"Notification of changes to '{project.proj_description}' in Tiering system"

        # Plain text email template
        text = f"""\
Hello,

There was a change made in Tiering system for the project "{NAME}" ({project.pa_number}) by {project.last_edited_by} on {TIME}. 
You can view this project at the following URL: {url}
If you are not the manager for this project then please email {FROM} to inform us of this error.

Thank you
        """

    # Case: project imported from PIM
    elif use_case == "ingest":
        message["Subject"] = (
            "Tiering requires more information "
            f"about your project '{project.proj_description}'"
        )

        # Plain text email template
        text = f"""\
Hello,

Your project "{NAME}" ({project.pa_number}) was added to Tiering on {TIME}. 
You can view this project at the following URL: {url}
If you are not the manager for this project then please email {FROM} to inform us of this error.

Thank you
        """
    # Case: Project not edited in last 12 months
    elif use_case == "request_update":
        message[
            "Subject"
        ] = f"""Tiering requires an update to project '{project.proj_description}'"""

        # Plain text email template
        text = f"""\
Hello,

Your project "{NAME}" ({project.pa_number}) is marked active in Tieirng, but has not been updated in the last 12 months. 
Please log into Tiering, ensure all information is up to date and accurate, and press the "Save" button at the bottom of the screen.
Until the project is updated, you will continue to recieve these emails every month. 
You can view this project at the following URL: {url}
If you are not the manager for this project then please email {FROM} to inform us of this error.

Thank you
        """
    else:
        print("use_case not valid")
        raise ValueError
    if MODE == "prod":
        TO = TO + ", SAS_Offer_Mgmt@l3harris.com"
    email_message = MIMEText(text, "plain")
    message.attach(email_message)

    if force_send_email or (MODE == "prod" and ENV != "test"):
        with smtplib.SMTP(SERVER, PORT) as server:
            server.sendmail(FROM, TO, message.as_string())
    else:
        LOGGER.info("\n\nEmail to send:")
        LOGGER.info("FROM: %s", FROM)
        LOGGER.info("TO: %s", ";".join(TO))
        LOGGER.info(text)
        LOGGER.info("\n\n")

    EmailLog.objects.create(
        recipients=str(TO),
        email_succeeded=True,
        case=use_case,
        project=project,
        pa_number=project.pa_number,
    )

    # Signal success
    return True
