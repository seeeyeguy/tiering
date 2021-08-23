from django.forms.models import model_to_dict

from dateutil.parser import parse
from dsa_auth.decorators.tiering_admins_only import LOGGER

from score_calculator.models.PursuitPrioritiesHelper import PursuitPrioritiesHelper

from tiering.models.EmailLog import EmailLog
from tiering.settings import TZ_INFO


def filter_email_log(search_parameters, limit=100):
    """ Filter Email log according to some search parameters dictionary """

    start_date = parse(search_parameters["startDate"], tzinfos=TZ_INFO)
    end_date = parse(search_parameters["endDate"], tzinfos=TZ_INFO)

    # Start with everything in date range
    emails = EmailLog.objects.filter(date_sent__range=(start_date, end_date)).order_by(
        "-date_sent"
    )
    LOGGER.info("\n\n\n Emails:%s \n\n\n", len(emails))
    # Filter by all given parameters
    if "paNumber" in search_parameters and search_parameters["paNumber"]:
        emails = emails.filter(pa_number__contains=search_parameters["paNumber"])

    if "projectName" in search_parameters and search_parameters["projectName"]:
        emails = emails.filter(
            project__proj_description__contains=search_parameters["projectName"]
        )

    if "emailType" in search_parameters and search_parameters["emailType"] != "All":
        emailType = {
            "New from PIM": "ingest",
            "New from CRM": "crm_ingest",
            "User Edit": "update",
            "Request for Annual Update": "request_update",
            "New Project Added": "project_added",
        }[search_parameters["emailType"]]
        emails = emails.filter(case=emailType)

    if "recipients" in search_parameters and search_parameters["recipients"]:
        emails = emails.filter(recipients__contains=search_parameters["recipients"])

    if "result" in search_parameters and search_parameters["result"] != "All":
        result = search_parameters["result"] == "Only Successes"
        emails = emails.filter(email_succeeded=result)

    LOGGER.info("\n\n\n Emails:%s \n\n\n", len(emails))

    # Convert to JSON serializable format
    ret = []
    n_results = len(emails)

    for email in emails:
        email_dict = model_to_dict(email)
        email_dict["date_sent"] = email.date_sent
        email_dict["project"] = (
            email.project.proj_description
            if email.project is not None
            else "No Project Name"
        )

        ret.append(email_dict)

        if limit > 0 and len(ret) == limit:
            break

    return {"emails": ret, "nResults": n_results}


def get_pursuit_priorities(proj_opportunity_name="", proj_sector="", limit=-1):
    """
    Retrieve contents of tiering_pursuit_priorities_helper table.

    Accepts:
    * proj_opportunity_name: filter fetched entries containing this opportunity
                                (if not empty string)
    * proj_sector: filter fetched entries for this sector (if not empty string)
    * limit: maximum number of entries to fetch, but will fetch all entries if negative

    Returns: Json object with list of fetched entries, and number of entries
    """

    ret = []

    # If no opportunity name or sector are specified, fetch all entries.
    do_filter = (proj_opportunity_name != "") and (proj_sector != "")
    entry_matches = True

    if do_filter:
        priorities = PursuitPrioritiesHelper.objects.filter(sector=proj_sector)
    else:
        priorities = PursuitPrioritiesHelper.objects.all()

    p_opp_name = proj_opportunity_name.lower()

    for priority in priorities:
        priority_dict = model_to_dict(priority)

        if do_filter:
            # Pursuit Priority matches Project if these criteria hold:
            # 1. Project name contains priority name (case insensitive)
            # 2. Sectors match (case sensitive) - applied in earlier filter
            entry_matches = priority_dict["opportunity_name"].lower() in p_opp_name

        if entry_matches:
            ret.append(priority_dict)

        if limit > 0 and len(ret) == limit:
            break

    return {"priorities": ret, "nResults": len(ret)}
