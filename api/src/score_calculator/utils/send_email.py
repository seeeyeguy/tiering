"""
- This send_email.py file is used to send emails to program managers whenever a change is made in the tiering system
"""

import smtplib

from email.mime.text import MIMEText

from types import SimpleNamespace
from email.mime.multipart import MIMEMultipart


def SendEmail(project, use_case):
    """
    - SendEmail function is used to send email to program managers if any change is made in tiering system
    - Param:
        - project = Model object which should have all the fields of the model ProjecTable
    """
    # Email smtp server information
    SERVER = "smtp.harris.com"
    PORT = 25
    FROM = "SAS_Offer_Mgmt@L3Harris.com"
    # Project Manager name goes here
    TO = []  # must be a list

    message = MIMEMultipart("alternative")
    message["From"] = FROM
    message["To"] = ", ".join(TO)

    url = f"http://uspby1lnhdped04.gcsd.harris.com:40000/score-calculator/{project.id}"

    # If use case is update in tiering then send specific template to program managers
    if use_case == "update":
        message[
            "Subject"
        ] = f"Notification of changes to {project.proj_description} in Tiering system"

        # Plain text email template
        text = f"""\
    Hello,

    There was a change made in Tiering system for the project "{project.proj_description}"
    by {project.last_edited_by} on {project.last_edited_at}. You can view this project at the following URL:
        {url}
    If you are not the manager for this project then please email {FROM}

    Thank you
        """

    # If use case is ingest in tiering then send this specific template to program managers
    elif use_case == "ingest":
        message["Subject"] = f"Notification of new program in tiering system"

        # Plain text email template
        text = f"""\
    Hello,

    Your program "{project.proj_description}" was added to Tiering on {project.last_edited_at}. 
    You can view this project at the following URL:
        {url}
    If you are not the manager for this project then please email {FROM}

    Thank you
        """

    email_message = MIMEText(text, "plain")
    message.attach(email_message)

    with smtplib.SMTP(SERVER, PORT) as server:
        server.sendmail(FROM, TO, message.as_string())


d = {
    "id": "5",
    "proj_description": "Some IRAD",
    "last_edited_by": "Chhewang Sherpa",
    "last_edited_at": "today",
}

project = SimpleNamespace(**d)
SendEmail(project, "update")
SendEmail(project, "ingest")
