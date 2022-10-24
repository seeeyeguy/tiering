import logging
from datetime import timedelta

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
import django_rq
from django_rq import job as job_decorator

from dsa_auth.decorators import tiering_admins_only, use_authentication

from score_calculator.cron.pursuit_priority_ingest import (
    PURSUIT_PRIORITY_IMPORT_FILE_PATH,
    populate_pursuit_priorities_from_excel_file,
    update_strategic_importance_from_priorities,
    validate_strategic_importance_excel_file,
)

from score_calculator.utils.tier_override_import import (
    TIER_OVERRIDE_IMPORT_FILE_PATH,
    populate_from_tier_override_import,
    validate_tier_override_excel_file,
)

LOGGER = logging.getLogger(__name__)

NUM_MIN_DELAY = 1  # Time in minutes to schedule jobs.
STRAT_IMPORT_JOB_NAME = "strategic_importance_update"
TIER_OVERRIDE_IMPORT_JOB_NAME = "tier_override_import"


@job_decorator("default")
def update_strategic_importance_wrapper(user_file, excel_file_path, user_email_list):
    """
    Callable RQ task to call update_stragic_importance_from_priorities()

    Params:
    * user_file: User-specified file specified by request
    * excel_file_path: Destination file path to copy user file to
    * user_email_list: String of recipients for error email notifications

    Returns:
    * None

    """

    try:
        # We copy the file again here so that the scheduler Docker service has it.
        copy_file_to_destination(user_file, excel_file_path)
        populate_pursuit_priorities_from_excel_file(
            excel_file_path, user_email_list, delete_file=False
        )
        update_strategic_importance_from_priorities()
    except Exception as err:
        # If the exception has not been handled by this point, well gee... log it.
        LOGGER.error("Error in pursuit priorities update from file:\n%s", str(err))


@job_decorator("default")
def tier_override_import_wrapper(user_file, excel_file_path):
    """
    Callable RQ task to call populate_from_tier_override_import()

    Params:
    * user_file: User-specified file specified by request
    * excel_file_path: Destination file path to copy user file to

    Returns:
    * None

    """
    try:
        # We copy the file again here so that the scheduler Docker service has it.
        copy_file_to_destination(user_file, excel_file_path)
        populate_from_tier_override_import(excel_file_path, delete_file=False)
    except Exception as err:
        LOGGER.error("Error in Tier Override Import from file:\n%s", str(err))


def copy_file_to_destination(user_file, dest_filepath):
    """
    Copies user-uploaded file to destination file path.

    Accepts:
    * user_file: User-specified file specified by request
    * dest_filepath: Destination file path to copy user file to

    Returns:
    * None
    """

    f = user_file
    if f.size < 1:
        LOGGER.exception("Error: Uploaded file has no data.")
    with open(dest_filepath, "wb+") as destination:
        for chunk in f.chunks():
            destination.write(chunk)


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

    f = request.FILES["file"]

    dest_filename = PURSUIT_PRIORITY_IMPORT_FILE_PATH
    copy_file_to_destination(f, dest_filename)

    use_email = getattr(request, "user") and (str(request.user) != "AnonymousUser")
    user_email_list = [str(request.user)] if use_email else []

    if dest_filename != "":
        try:
            scheduler = django_rq.get_scheduler("default")

            # Ensure that only one of these jobs is running at a time
            jobs = scheduler.get_jobs()
            for job in jobs:
                if (
                    "job_name" in job.meta
                    and job.meta["job_name"] == STRAT_IMPORT_JOB_NAME
                ):
                    job.delete()

            # Schedule new job for updating strategic importance
            scheduler.enqueue_in(
                timedelta(minutes=NUM_MIN_DELAY),  # Execute in NUM_MIN_DELAY minutes
                update_strategic_importance_wrapper,
                f,
                dest_filename,
                user_email_list,
                meta={"job_name": STRAT_IMPORT_JOB_NAME},
            )

        except Exception as err:
            LOGGER.error("Error in pursuit priorities update from file:\n%s", str(err))
            return HttpResponse(status=502)

    return HttpResponse(status=200) if dest_filename != "" else HttpResponse(status=404)


@csrf_exempt
@use_authentication
@tiering_admins_only
def validate_strategic_importance(request):
    """ View to validate format of user-provided Excel file with updated
        opportunity priorities."""

    filepath = PURSUIT_PRIORITY_IMPORT_FILE_PATH
    LOGGER.info("--- Validating Strategic Importance Updates ---")
    LOGGER.info(request)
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

    return JsonResponse({"status": check, "error": err_msg})


@csrf_exempt
@use_authentication
@tiering_admins_only
def tier_override_import(request):
    """ View to import override proposed tier and proposed tier justification. """

    LOGGER.info(
        "Incoming file upload request: %s, request.POST: %s", request, request.POST
    )

    f = request.FILES["file"]

    dest_filename = TIER_OVERRIDE_IMPORT_FILE_PATH
    copy_file_to_destination(f, dest_filename)

    scheduler = django_rq.get_scheduler("default")

    # Ensure that only one of these jobs is running at a time.
    # Delete older jobs.
    jobs = scheduler.get_jobs()
    for job in jobs:
        if (
            "job_name" in job.meta
            and job.meta["job_name"] == TIER_OVERRIDE_IMPORT_JOB_NAME
        ):
            job.delete()

    # Schedule new job to override tier.
    scheduler.enqueue_in(
        timedelta(minutes=1),
        tier_override_import_wrapper,
        f,
        dest_filename,
        meta={"job_name": TIER_OVERRIDE_IMPORT_JOB_NAME},
    )

    return HttpResponse(status=200)


@csrf_exempt
@use_authentication
@tiering_admins_only
def validate_tier_override(request):
    """ View to validate format of user-provided Excel file with tier
        override."""

    filepath = TIER_OVERRIDE_IMPORT_FILE_PATH
    LOGGER.info("--- Validating Tier Override ---")
    LOGGER.info(request)
    LOGGER.info(filepath)
    LOGGER.info("------------------------------------------------")

    check = False
    err_msg = ""

    if filepath != "":
        try:
            check, err_msg = validate_tier_override_excel_file(filepath)
            LOGGER.info("File validation status: %s", str(check))
            if not check:
                LOGGER.info("\t%s", err_msg)
        except Exception as err:
            LOGGER.error("Error in tier override validation:\n%s", str(err))
            return HttpResponse(status=502)
    else:
        return HttpResponse(status=404)

    return JsonResponse({"status": check, "error": err_msg})
