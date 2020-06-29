"""
- This send_email.py file is used to send emails to program managers whenever a change is made in the tiering system
"""

import smtplib
from datetime import datetime
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart


def SendEmail(project):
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
    message["Subject"] = "There has been a change made to a tier program"
    message["From"] = FROM
    message["To"] = ", ".join(TO)

    url = f"site/pmo/score_calculator/{project.id}"

    # HTML email template
    message = f"""\
            <html>
            <body>
            <p>
                Hello,
                <br>
                <br>
                There was a change made in the Tiering system for {project.proj_description}
                by {project.last_edited_by} on {project.last_edited_at}. <br>
                <a href={url}>Here</a> is the link to see that change.
                If you are not the manager for this project then please contact Russell Flamm (Russell.Flamm@l3harris.com)
                <br>
                <br>
                Thanks
            </p>
            """

    email_message = MIMEText(html, "html")
    message.attach(email_message)

    with smtplib.SMTP(SERVER, PORT) as server:
        server.sendmail(FROM, TO, message.as_string())

