from dateutil.parser import parse

from django.forms.models import model_to_dict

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

    # Filter by all given parameters
    if "paNumber" in search_parameters:
        emails = emails.filter(pa_number__contains=search_parameters["paNumber"])

    if "projectName" in search_parameters:
        emails = emails.filter(
            project__proj_description__contains=search_parameters["projectName"]
        )

    if "emailType" in search_parameters and search_parameters["emailType"] != "All":
        emailType = {
            "New from PIM": "ingest",
            "User Edit": "update",
            "Request for Annual Update": "request_update",
            "New Project Added": "project_added"
        }[search_parameters["emailType"]]
        emails = emails.filter(case=emailType)

    if "recipients" in search_parameters:
        emails = emails.filter(recipients__contains=search_parameters["recipients"])

    if "result" in search_parameters and search_parameters["result"] != "All":
        result = True if search_parameters["result"] == "Only Successes" else False
        emails = emails.filter(email_succeeded=result)

    # Convert to JSON serializable format
    ret = []
    n_results = len(emails)

    for email in emails:
        email_dict = model_to_dict(email)
        email_dict["date_sent"] = email.date_sent
        email_dict["project"] = email.project.proj_description

        ret.append(email_dict)

        if limit > 0 and len(ret) == limit:
            break

    return {"emails": ret, "nResults": n_results}
