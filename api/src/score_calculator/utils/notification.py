from datetime import datetime
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from os import getenv
import logging
import smtplib
from tiering.settings import SERVER, FROM, PORT
from tiering.utils.email_utils import (
    get_program_manager_email_list as getpm,
    get_contract_manager_email_list as getcm,
)

LOGGER = logging.getLogger(__name__)


def send_email(project, use_case="update"):
    """
    SendEmail function is used to send email to program managers if any change
    is made in tiering system
    Param:
        - project:  Model object with all the fields of the model ProjectTable
        - use_case: String variable that chooses different templates depending
                    on the use case. Possible values are "update" (default) or
                    "ingest".
    """



    # Concat the lists so everyone gets notified at the same time; A list of
    # recipients is required by the SMTP library
    TO: list = getpm(project.pa_number) + getcm(project.pa_number)

    # Stakeholders requested noop on empty recipient list


    if not TO:
        return

    TIME = project.last_edited_at.strftime("%m/%d/%Y at %I:%M:%S %p")
    NAME = project.proj_description or "(Unnamed)"

    message = MIMEMultipart("alternative")
    message["From"] = FROM
    message["To"] = TO

    url = f"http://uspby1lnhdped04.gcsd.harris.com:40000/score-calculator/{project.id}"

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
        message[
            "Subject"
        ] = f"""Tiering requires more information about your project '{project.proj_description}'"""

        # Plain text email template
        text = f"""\
Hello,

Your project "{NAME}" ({project.pa_number}) was added to Tiering on {TIME}. 
You can view this project at the following URL: {url}
If you are not the manager for this project then please email {FROM} to inform us of this error.

Thank you
        """
    else:
        print("Use case not valid")
        raise ValueError

    email_message = MIMEText(text, "plain")
    message.attach(email_message)

    ENV = getenv("ENV", "test")
    MODE = getenv("MODE", "dev")
    if MODE == "prod" and ENV != "test":
        with smtplib.SMTP(SERVER, PORT) as server:
            server.sendmail(FROM, TO, message.as_string())
    else:
        LOGGER.info("\n\nEmail to send:")
        LOGGER.info("FROM: %s", FROM)
        LOGGER.info("TO: %s", ";".join(TO))
        LOGGER.info(text)
        LOGGER.info("\n\n")

