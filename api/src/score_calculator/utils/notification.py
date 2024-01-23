from ast import literal_eval
import json

from pathlib import Path
from email.mime.base import MIMEBase
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email import encoders
from os import getenv
import logging
import smtplib
from datetime import date
import re
from tiering.settings import SERVER, FROM, PORT, DEV_ENGINEERS
from tiering.models.EmailLog import EmailLog
from tiering.models.EmailSettings import EmailSettings

from tiering.utils.pmeo_utils import get_start_date, get_end_date, get_contract_value
from tiering.utils.pmo_exception import PMOException


LOGGER = logging.getLogger(__name__)
SAS_EMAIL = "SAS_Offer_Mgmt@l3harris.com"
BOOTS_EMAIL = "boots@l3harris.com"


def last_names_match(name, email):
    """ Check if last names of name and email match. """

    # If there no name or email they don't match.
    if name is None or email is None:
        return False

    # Make every letter lowercase for easy comparison.
    name = name.lower()
    email = email.lower()

    # If the domain is l3harris.com, check.
    # Else, assume is not valid.
    if "l3harris.com" in email:
        # Get the last name from name.
        last_name_from_name = name.split(",")[0]

        # Remove spaces and apostrophe's in name.
        last_name_from_name = last_name_from_name.replace("'", "")
        last_name_from_name = last_name_from_name.replace(" ", "")

        # Get last name from email by removing .com
        # And search for the next dot from right to left.
        start = email[:-4].rfind(".") + 1
        end = email.find("@")
        last_name_from_email = email[start:end]

        # Check if last_name_from_email is trl.
        # If it is get last name again.
        if last_name_from_email == "trl":
            # Get new start index removing ".trl@l3harris.com" from the email.
            start = email[:-17].rfind(".") + 1

            # Set end to length of email after removing ".trl@l3harris.com".
            end = len(email[:-17])
            last_name_from_email = email[start:end]

        # Remove numbers from email
        digits = r"[0-9]"
        last_name_from_email = re.sub(digits, "", last_name_from_email)

        return last_name_from_name == last_name_from_email

    return False


def get_email_recipients(project, email_settings) -> list:
    """ Construct list representations of email recipients based on email settings. """

    # Unfortunately some emails in Tiering take the form
    # 'FIRST.LAST@L3Harris.com', while others take the form
    # '["FIRST.LAST@L3Harris.com"]'. I don't know what we'll settle on,
    # so I'm handling both cases.
    # Calling literal_eval on a plain string causes a ValueError
    # This was tested by passing an email address, like below example:
    # >>> literal_eval("Steven.Rohr@L3Harris.com")
    # Traceback (most recent call last):
    # File "<console>", line 1, in <module>
    # File "/usr/local/lib/python3.6/ast.py", line 85, in literal_eval
    #     return _convert(node_or_string)
    # File "/usr/local/lib/python3.6/ast.py", line 84, in _convert
    #     raise ValueError('malformed node or string: ' + repr(node))
    # ValueError: malformed node or string: <_ast.BinOp object at 0x7f9d5ef20f28>

    to_list = []
    cc_list = []

    for setting in email_settings:
        if setting.send_email_to_role:
            # Add Program Manager as email recipient
            if setting.role == "Program Manager" and project.program_manager_email:
                try:
                    to_list += literal_eval(project.program_manager_email)
                except ValueError:
                    to_list.append(project.program_manager_email)
            # Add Contracts Manager as email recipient
            if setting.role == "Contracts Manager" and project.contracts_manager_email:
                try:
                    to_list += literal_eval(project.contracts_manager_email)
                except ValueError:
                    to_list.append(project.contracts_manager_email)
            # Add Boots email as email recipient
            if setting.role == "Boots":
                if setting.email_type == "project_added":
                    to_list.append(BOOTS_EMAIL)
                else:
                    cc_list.append(BOOTS_EMAIL)
            # Add SAS Offer Management as email recipient
            if setting.role == "SAS Offer Management":
                cc_list.append(SAS_EMAIL)
            # Add DEV ENGINEERS as email recipient
            if setting.role == "Dev Engineers":
                cc_list += json.loads(DEV_ENGINEERS)

    return to_list, cc_list


# pylint: disable=too-many-branches, too-many-statements, too-many-arguments
def send_email(
    project,
    use_case="update",
    TO=None,
    force_send_email=False,
    message_details="N/A",
    files=None,
):
    """
    SendEmail function is used to send email to program managers if any change
    is made in tiering system, or to notify developers of internal failures.
    Use case details: https://confluenceopen01.gs.myharris.net/display/DSA/Email+Log
    Parameters:
        - project <ProjectTable>: Model object of project email is about
        - use_case <string>: Variable to specify different templates depending
                    on the use case. Possible values are:
                    "update" (default), "ingest", "crm_ingest", "pim_failure",
                    "crm_failure", "request_update", "connection_failure",
                    "connection_restored", "priority_failure",
                    "unmapped_crm_values", "crm_mapping_failure"
        - TO <list> or None: Recipient list. If None provided reach out to
                    PMEO DWH to determine recipients. If something provided as
                    parameter use that instead verbatim. Used for testing.
        - force_send_mail <bool>: If passed True, short-circuit the logic
                    that prevents mail being sent outside of prod configuration.
                    Used for testing.
        - message_details <string>: Details to add to email notification.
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

    # Avoid TO parameter default value of empty list.
    if TO is None:
        TO = []
    CC = []

    # If the manager name and the manager email don't match, don't send.
    if use_case in ("ingest", "crm_ingest", "update", "request_update"):
        name = ""
        email = ""

        # Check whether it is a project or proposal.
        if project.project_type == "Pgm":
            name = project.program_manager
            email = project.program_manager_email

        else:
            name = project.bd_manager
            email = project.bd_manager_email

        # Create an Email Log entry if last name's don't match.
        if not last_names_match(name, email):
            EmailLog.objects.create(
                recipients=str(";".join(TO)),
                email_succeeded=False,
                case=use_case,
                project=project,
                pa_number=project.pa_number,
                opportunity_id=project.opportunity_id,
                mismatch=True,
            )

            # Return false to not send email.
            return False

    if use_case not in (
        "pim_failure",
        "crm_failure",
        "connection_failure",
        "connection_restored",
        "priority_failure",
        "unmapped_crm_values",
        "crm_mapping_failure",
    ):
        TIME = project.last_edited_at.strftime("%m/%d/%Y at %I:%M:%S %p")
        NAME = project.proj_description or "(Unnamed)"
        url = f"https://usmlb1pmeo1p.rootforest.com/score-calculator/{project.id}"

    message = MIMEMultipart("alternative")

    # Case: A project in Tiering was saved, a new project was added, or a project was
    # marked inactive. This is also the default case of send_email().
    if use_case == "update":
        update_email_settings = EmailSettings.objects.filter(email_type="update")
        to_list, cc_list = get_email_recipients(project, update_email_settings)
        TO += to_list
        CC += cc_list

        message[
            "Subject"
        ] = f"Notification of changes to '{project.proj_description}' in Tiering system"

        # Plain text email template
        text = f"""\
Hello,

There was a change made in Tiering system for the project "{NAME}" ({project.pa_number}) by {project.last_edited_by} on {TIME}. 
You can view this project at the following URL: {url}
If you are not the manager for this project then please update PeopleSoft, Forecast SI, or other sources.

Any Questions email SAS_Offer_Mgmt@L3Harris.com

Thank you
        """
    # pylint: disable = line-too-long
    # Case: use case is failure in tiering then send specific
    # template to developers to resolve the issue
    elif use_case in (
        "pim_failure",
        "crm_failure",
        "priority_failure",
        "crm_mapping_failure",
    ):

        email_elems = {
            "pim_failure": ("PIM", "developers"),
            "crm_failure": ("CRM", "developers"),
            "priority_failure": ("Pursuit Priorities", "admin"),
            "crm_mapping_failure": ("CRM-to-Tiering Mapping", "admin"),
        }
        ingest_name, addressee = email_elems[use_case]
        message["Subject"] = f"{ingest_name} Ingest Failure"
        text = f"""\
Hello {addressee},

Tiering has encountered a {ingest_name} ingest failure. Please resolve this issue.

Error Details:\n{message_details}

Thank you
        """
    # Case: project imported from PIM or CRM
    elif use_case in ("ingest", "crm_ingest"):
        ingest_email_settings = EmailSettings.objects.filter(email_type="ingest")
        to_list, cc_list = get_email_recipients(project, ingest_email_settings)
        TO += to_list
        CC += cc_list

        message["Subject"] = (
            "Tiering requires more information "
            f"about your project '{project.proj_description}'"
        )
        project_identifier = (
            project.pa_number if use_case == "ingest" else project.opportunity_id
        )
        # Plain text email template
        text = f"""\
Hello,

Your project "{NAME}" ({project_identifier}) was added to Tiering on {TIME}. 
You can view this project at the following URL: {url}
If you are not the manager for this project then please update PeopleSoft, Forecast SI, or other sources.

Any Questions email SAS_Offer_Mgmt@L3Harris.com

Thank you
        """
    # Case: Project not edited in last 12 months
    elif use_case == "request_update":
        request_update_email_settings = EmailSettings.objects.filter(
            email_type="request_update"
        )
        to_list, cc_list = get_email_recipients(project, request_update_email_settings)
        TO += to_list
        CC += cc_list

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
If you are not the manager for this project then please update PeopleSoft, Forecast SI, or other sources.

Any Questions email SAS_Offer_Mgmt@L3Harris.com

Thank you
        """
    elif use_case == "connection_failure":
        message["Subject"] = "Tiering external source(s) connection failure"

        # Plain text email template
        text = f"""\
Hello,

Tiering has failed to connect to external source(s).

Here are the details:{message_details}
        """
    elif use_case == "connection_restored":
        message["Subject"] = "Tiering external sources connection restored"

        # Plain text email template
        text = f"""\
Hello,

Tiering has restored the connection to all the external sources.

Thank you
        """

    elif use_case == "unmapped_crm_values":
        message["Subject"] = "Unmapped CRM values detected"

        # Plain text email template
        text = f"""\
Hello,

New values from CRM need to be mapped in Tiering: {message_details}

Please update the Confluence 'CRM Data Used' table and 'CRM Field Mapping' table(s) when the mapping has been completed:
https://confluenceopen01.gs.myharris.net/display/DSA/External+Data+Source+Mappings+for+Tiering+Application

Thank you
        """

    else:
        print("use_case not valid")
        raise ValueError

    # Stakeholders requested noop on empty recipient list
    if not TO:
        EmailLog.objects.create(
            recipients=str(TO),
            email_succeeded=False,
            case=use_case,
            project=project,
            pa_number=project.pa_number,
            opportunity_id=project.opportunity_id,
        )
        return False

    email_message = MIMEText(text, "plain")
    message.attach(email_message)

    message["From"] = FROM
    message["To"] = ";".join(TO)
    message["Cc"] = ";".join(CC)

    # Add attachment(s) to email
    if files:
        for path in files:
            attachment = MIMEBase("application", "octet-stream")
            attachment.set_payload(open(path, "rb").read())
            encoders.encode_base64(attachment)
            attachment.add_header(
                "Content-Disposition", "attachment; filename={}".format(Path(path).name)
            )
            message.attach(attachment)

    if force_send_email or (MODE == "prod" and ENV != "test"):
        with smtplib.SMTP(SERVER, PORT) as server:
            server.sendmail(FROM, TO, message.as_string())
    else:
        LOGGER.info("\n\nEmail to send:")
        LOGGER.info("FROM: %s", FROM)
        LOGGER.info("TO: %s", ";".join(TO))
        LOGGER.info("CC: %s", ";".join(CC))
        LOGGER.info(text)
        LOGGER.info("\n\n")

    if use_case in (
        "pim_failure",
        "crm_failure",
        "connection_failure",
        "connection_restored",
        "priority_failure",
        "unmapped_crm_values",
        "crm_mapping_failure",
    ):
        EmailLog.objects.create(
            recipients=str(";".join(TO)),
            email_succeeded=True,
            case=use_case,
            project=None,
            pa_number=None,
            opportunity_id=None,
        )
    else:
        EmailLog.objects.create(
            recipients=str(";".join(TO)),
            email_succeeded=True,
            case=use_case,
            project=project,
            pa_number=project.pa_number,
            opportunity_id=project.opportunity_id,
        )

    # Signal success
    return True


def send_new_projects_email(new_projects, force_send_email=False):
    """
    Function is used to send email to BOOTS team if any new
    projects were added in the Tiering system.
    Parameters:
        - new_projects <list>: List containing containing ProjectTable model
                    objects of which an email will be sent about.
        - force_send_mail <bool>: If passed True, short-circuit the logic
                    that prevents mail being sent outside of prod configuration.
                    Used for testing.
    """

    ENV = getenv("ENV", "test")
    MODE = getenv("MODE", "dev")

    # Some simple checks of how the function is being invoked to avoid wierd behavior.
    if MODE == "prod" and force_send_email:
        raise PMOException(
            "User Error: send_email should not be used"
            + " with force_send_email=True and fixed TO parameters in production!",
            status=400,
        )
    if MODE == "dev" and force_send_email:
        raise PMOException(
            "User Error: send_email should not be used"
            + " with force_send_email=True and real PM/CM recipients in dev!",
            status=400,
        )

    # Use case of the email.
    use_case = "project_added"

    TO = []
    CC = []
    project_added_email_settings = EmailSettings.objects.filter(
        email_type="project_added"
    )
    to_list, cc_list = get_email_recipients(None, project_added_email_settings)
    TO += to_list
    CC += cc_list

    # Today's date
    today = date.today().strftime("%m/%d/%Y")

    # HTML text email template
    html_text = """
<html>
<head>
<title> Project Information </title>
</head>
<body>
<p> Hello,
<br>There was a change made in Tiering system. The following projects were added to Tiering today (%s):
</p>
<table border = "1">
<tr><th>PA</th><th>Project Name</th><th>Calculated Tier</th><th>PM</th><th>CM</th><th>FM</th><th>Contract Value</th><th>Start Date</th><th>End Date</th><th>Date Created</th></tr>
    """ % (
        today
    )
    # Loop through the new projects
    for n_project in new_projects:

        # PA number for the new project
        pa_number = n_project.pa_number

        # Name of the project
        p_name = n_project.proj_description or "(Unnamed)"

        # Auto-tier value
        auto_tier = n_project.auto_tier

        # The names and emails of the POCs of the new project
        pm_name = n_project.program_manager
        cm_name = n_project.contracts_manager
        fm_name = n_project.finance_manager
        pm_email = n_project.program_manager_email
        cm_email = n_project.contracts_manager_email
        fm_email = n_project.finance_manager_email

        # Get the contract value of the new project
        contract_value = get_contract_value(pa_number)

        # Get start and end dates of the project
        start_date = get_start_date(pa_number)
        end_date = get_end_date(pa_number)

        # Date of the creation of the new project.
        date_created = n_project.last_edited_at.strftime("%m/%d/%Y")

        # Create html row text for the table
        html_row_text = """
<tr><td> %s </td><td> %s </td><td> %s </td><td> %s <br>Email: %s</td><td> %s <br>Email: %s</td><td> %s <br>Email: %s</td><td> %s </td><td> %s </td><td> %s </td><td> %s</td></tr>

        """ % (
            pa_number,
            p_name,
            auto_tier,
            pm_name,
            pm_email,
            cm_name,
            cm_email,
            fm_name,
            fm_email,
            contract_value,
            start_date,
            end_date,
            date_created,
        )

        html_text += html_row_text

    # Finish the html text
    html_text += "</table><p> Thank you </p></body></html>"

    # Create message to be sent.
    message = MIMEMultipart("alternative", None, [MIMEText(html_text, "html")])
    message["From"] = FROM
    message["To"] = ";".join(TO)
    message["Cc"] = ";".join(CC)
    message["Subject"] = f"Notification of new projects added in Tiering system {today}"

    if force_send_email or (MODE == "prod" and ENV != "test"):
        with smtplib.SMTP(SERVER, PORT) as server:
            server.sendmail(FROM, TO, message.as_string())
    else:
        LOGGER.info("\n\nEmail to send:")
        LOGGER.info("FROM: %s", FROM)
        LOGGER.info("TO: %s", ";".join(TO))
        LOGGER.info("%s \n\n", html_text)

    # Create EmailLogs
    for project_added in new_projects:
        EmailLog.objects.create(
            recipients=str(";".join(TO)),
            email_succeeded=True,
            case=use_case,
            project=project_added,
            pa_number=project_added.pa_number,
            opportunity_id=project_added.opportunity_id,
        )
