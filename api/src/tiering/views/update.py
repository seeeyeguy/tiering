import logging
from datetime import timedelta

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
import django_rq
from django_rq import job as job_decorator

from dsa_auth.decorators import (
    tiering_admins_only,
    use_authentication,
)
from tiering.scripts.load_crm_tiering_mappings import (
    CRM_TIERING_MAPPING_EXCEL,
    update_crm_mappings_from_excel,
)


LOGGER = logging.getLogger(__name__)

NUM_MIN_DELAY = 1  # Minutes to schedule CRM Mapping update
CRM_MAPPING_IMPORT_JOB_NAME = "crm_mapping_update"


def copy_user_crm_mapping_file(user_file, dest_filepath=CRM_TIERING_MAPPING_EXCEL):
    """
    Copies user-uploaded CRM mapping file to destination file path.

    Accepts:
    * user_file: User-specified file specified by request
    * dest_filepath: Destination file path to copy user file to

    Returns:
    * None
    """

    f = user_file
    if f.size < 1:
        LOGGER.exception("Error: CRM Mapping has no data.")
    with open(dest_filepath, "wb+") as destination:
        for chunk in f.chunks():
            destination.write(chunk)


@job_decorator("default")
def update_crm_mappings_from_excel_wrapper(
    user_file,
    excel_file_path,
    user_email_list,
):
    """
    Callable RQ task to call update_crm_mappings_from_excel()

    Accepts:
        * user_file: User-specified file from request
        * excel_file_path: Destination file path to copy user file to
        * user_email_list: String of recipients for error email notifications

    Returns:
        * None
    """

    try:
        # We copy the file again here so that the scheduler Docker service has it.
        copy_user_crm_mapping_file(user_file, excel_file_path)

        update_crm_mappings_from_excel(excel_file_path, user_email_list)

    except Exception as err:
        LOGGER.error("Error in crm mappings update from file:\n%s", err)



@csrf_exempt
@use_authentication
@tiering_admins_only
def update_crm_mappings(request):
    """ View to update CRM-to-Tiering mappings from user-specified Excel.
        Endpoint verifies user-provided Excel file. """

    LOGGER.info("--- Update CRM Mappings ---")
    LOGGER.info(request)
    LOGGER.info(request.POST)
    LOGGER.info("---------------------------")

    f = request.FILES["file"]

    # Copy the file so that the api Docker service has it.
    dest_filename = CRM_TIERING_MAPPING_EXCEL
    copy_user_crm_mapping_file(f, dest_filename)

    use_email = getattr(request, "user") and (str(request.user) != "AnonymousUser")
    user_email_list = [str(request.user)] if use_email else []

    # TODO: Remove this block
    from tiering.settings import DEV_ENGINEERS
    import json
    user_email_list = json.loads(DEV_ENGINEERS)

    LOGGER.info("USER EMAIL: %s", user_email_list)  # TODO: Remove
    # temp_dest_filename = dest_filename
    # try:
    #     update_crm_mappings_from_excel(temp_dest_filename, user_email_list)  # TODO: Remove
    # except PMOException:
    #     pass
    # dest_filename = ""  # TODO: Remove

    if dest_filename != "":
        try:
            scheduler = django_rq.get_scheduler("default")

            # Ensure only one of these jobs is running.
            # Delete older jobs.
            jobs = scheduler.get_jobs()
            for job in jobs:
                if (
                    "job_name" in job.meta
                    and job.meta["job_name"] == CRM_MAPPING_IMPORT_JOB_NAME
                ):
                    job.delete()

            # Schedule new job for updating CRM mapping
            scheduler.enqueue_in(
                timedelta(minutes=NUM_MIN_DELAY),
                update_crm_mappings_from_excel_wrapper,
                f,
                dest_filename,
                user_email_list,
                meta={
                    "job_name": CRM_MAPPING_IMPORT_JOB_NAME,
                }
            )

        except Exception as err:
            LOGGER.error("Error in crm mappings update from file:\n%s", err)
            return HttpResponse(status=502)

    # dest_filename = temp_dest_filename  # TODO: Remove

    return (
        HttpResponse(status=200)
        if dest_filename != ""
        else HttpResponse(status=404)
    )

    # try:
    #     update_crm_mappings_from_excel()
    # except PMOException as exc:
    #     LOGGER.error(exc)
    #     return JsonResponse({
    #         "status"
    #     })