import os
import json
import logging

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
import django_rq
from django_rq import job as job_decorator

from dsa_auth.decorators import (
    tiering_admins_only,
    use_authentication,
)

from score_calculator.cron.pursuit_priority_ingest import (
    populate_pursuit_priorities_from_excel_file,
    update_stragic_importance_from_priorities,
    validate_strategic_importance_excel_file,
)

LOGGER = logging.getLogger(__name__)

NUM_MIN_DELAY = 1
SAVED_FILENAME = "/tmp/pursuit_priorities_uploaded.xlsx"


@job_decorator("default")
def update_strategic_importance_wrapper(excel_file_path, user_email_list):
    """
    Callable RQ task to call update_stragic_importance_from_priorities()

    """

    try:
        populate_pursuit_priorities_from_excel_file(
            excel_file_path,
            user_email_list,
            delete_file=False,
        )
        update_stragic_importance_from_priorities()
    except Exception as err:
        # If the exception has not been handled by this point, well gee... log it.
        LOGGER.error("Error in pursuit priorities update from file:\n%s", str(err))


@csrf_exempt
@use_authentication
@tiering_admins_only
def update_strategic_importance(request):
    """ View to update Strategic Importance of opportunities tracked by Tiering.
        Endpoint verifies user-provided Excel file."""

    LOGGER.info("Incoming file upload! request:")
    LOGGER.info(request)
    LOGGER.info("request.POST:")
    LOGGER.info(request.POST)

    # project = request.POST["project_id"]
    f = request.FILES["file"]
    if f.size < 1:
        LOGGER.exception("Error: Pursuit Priority has no data.")

    dest_filename = SAVED_FILENAME
    with open(dest_filename, "wb+") as destination:
        for chunk in f.chunks():
            destination.write(chunk)

    # data = json.load(request)
    # filepath = data["filepath"] if "filepath" in data else ""
    use_email = getattr(request, "user") and (str(request.user) != "AnonymousUser")
    user_email_list = [str(request.user)] if use_email else []

    # LOGGER.info("--- Incoming Strategic Importance Updates ---")
    # LOGGER.info(data)
    # LOGGER.info("Email List: %s", str(user_email_list))
    # LOGGER.info("----------------------------------------------")

    if dest_filename != "":
        try:
            # This invokes the delay() function, which runs the task asynchronously.
            update_strategic_importance_wrapper.delay(dest_filename, user_email_list)
            # update_strategic_importance_wrapper(dest_filename, user_email_list)
            scheduler = django_rq.get_scheduler("default")
            jobs = scheduler.get_jobs()
            for job in jobs:
                LOGGER.info("THIS IS THE JOB: %s", job)
        except Exception as err:
            LOGGER.error("Error in pursuit priorities update from file:\n%s", str(err))
            return HttpResponse(status=502)

    return (
        HttpResponse(status=200)
        if dest_filename != ""
        else HttpResponse(status=404)
    )


@csrf_exempt
@use_authentication
@tiering_admins_only
def validate_strategic_importance(request):
    """ View to validate format of user-provided Excel file with updated
        opportunity priorities."""

    filepath = SAVED_FILENAME
    LOGGER.info("--- Validating Strategic Importance Updates ---")
    LOGGER.info(filepath)
    LOGGER.info("------------------------------------------------")

    check = False
    err_msg = ""

    if filepath != "":
        try:
            check, err_msg = validate_strategic_importance_excel_file(filepath)
            LOGGER.info("File validation status: %s", str(check))
            if not check:
                LOGGER.info("\t%s", err_msg)
        except Exception as err:
            LOGGER.error("Error in pursuit priorities file validation:\n%s", str(err))
            return HttpResponse(status=502)
    else:
        return HttpResponse(status=404)

    return JsonResponse({
        "status": check,
        "error": err_msg,
    })
