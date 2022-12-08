import json
import logging
from datetime import timedelta

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
import django_rq
from django_rq import job as job_decorator

from dsa_auth.decorators import tiering_admins_only, use_authentication
from tiering.models.CRMTieringMapping import CRMTieringMapping
from tiering.models.EmailSettings import EmailSettings
from tiering.scripts.load_crm_tiering_mappings import (
    CRM_TIERING_MAPPING_EXCEL,
    update_crm_mappings_from_excel,
)
from tiering.utils.crm_exceptions import CRMMappingUpsertError
from tiering.utils.email_settings_exceptions import EmailSettingsUpsertError


LOGGER = logging.getLogger(__name__)

NUM_MIN_DELAY = 1  # Minutes to schedule CRM Mapping update
CRM_MAPPING_IMPORT_JOB_NAME = "crm_mapping_update"
FAILED_UPDATE_JOB_NAME = "retry_failed_update"
FAILED_INGEST_JOB_NAME = "retry_failed_ingest"


def copy_user_crm_mapping_file(user_file, dest_filepath=CRM_TIERING_MAPPING_EXCEL):
    """
    DEPRECATED DUE TO PMO-1053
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


@csrf_exempt
@use_authentication
@tiering_admins_only
def upsert_crm_mapping(request):
    """
    Create/Update/Delete an instance of a CRM mapping in the db

    Accepts:
        * request (dict): data for creating/updating/deleting a mapping

    Returns:
        * if deleting a mapping:
            dict("id": int)
        * if adding/updating a mapping:
            dict(
                "id": int,
                "crm_field": string,
                "crm_value": string,
                "tiering_ui_value": string,
            )
    """

    try:

        data = json.load(request)

        mapping_id = data["mapping_id"]
        crm_field = data["crm_field"]
        crm_value = data["crm_value"].strip()
        tiering_ui_value = data["tiering_ui_value"].strip()
        delete_mapping = data["delete_mapping"]

        # Delete existing mapping from the database
        if delete_mapping and mapping_id:
            CRMTieringMapping.objects.filter(id=mapping_id).delete()
            return JsonResponse(data={"id": mapping_id}, safe=False)

        # Verify we are not creating/updating a mapping with any empty strings
        if not (crm_field and crm_value and tiering_ui_value):
            raise CRMMappingUpsertError(
                "Can't create/update a mapping with an empty string for any values."
            )

        # Find mapping with matching crm value, excluding the current mapping itself
        matching_crm_value = CRMTieringMapping.objects.filter(
            crm_value=crm_value
        ).exclude(id=mapping_id)

        # Update existing mapping
        if mapping_id:
            # Check if there is an existing mapping with matching id
            matching_id = CRMTieringMapping.objects.filter(id=mapping_id)

            # Update existing mapping with matching id if no duplicate mapping found
            if matching_id.exists() and not matching_crm_value.exists():
                matching_id.update(
                    crm_field=crm_field,
                    crm_value=crm_value,
                    tiering_ui_value=tiering_ui_value,
                )

                # Get newly updated mapping
                mapping = CRMTieringMapping.objects.get(
                    id=mapping_id, crm_value=crm_value
                )

                return JsonResponse(
                    data={
                        "id": mapping.id,
                        "crm_field": mapping.crm_field,
                        "crm_value": mapping.crm_value,
                        "tiering_ui_value": mapping.tiering_ui_value,
                    }
                )

        # Create new mapping
        if not matching_crm_value.exists():
            mapping = CRMTieringMapping.objects.create(
                crm_field=crm_field,
                crm_value=crm_value,
                tiering_ui_value=tiering_ui_value,
            )

            return JsonResponse(
                data={
                    "id": mapping.id,
                    "crm_field": mapping.crm_field,
                    "crm_value": mapping.crm_value,
                    "tiering_ui_value": mapping.tiering_ui_value,
                }
            )

        return HttpResponse(status=400)

    except KeyError as exc:
        LOGGER.error("An error occurred when upserting a crm mapping: %s", exc)


@csrf_exempt
@use_authentication
@tiering_admins_only
def update_email_setting(request):
    """
    Update an instance of an email setting in the EmailSetting database.

    Accepts:
        * request: dict(
            "setting_id": int,
            "email_type": string,
            "role": string,
            "send_email_to_role": bool,
          )

    Returns:
        * dict(
            "id": int,
            "email_type": string,
            "role": string,
            "send_email_to_role": bool,
          )
    """

    try:

        data = json.load(request)

        setting_id = data["setting_id"]
        email_type = data["email_type"]
        role = data["role"]
        send_email_to_role = data["send_email_to_role"]

        # Verify we are not updating a setting with any null values.
        if not (setting_id and email_type and role):
            raise EmailSettingsUpsertError(
                "Can't update an email setting with an empty string for any values."
            )

        # Find setting with matching id to update
        email_setting_to_update = EmailSettings.objects.filter(id=setting_id)

        # Update existing mapping with matching id if no duplicate mapping found
        if email_setting_to_update.exists():
            email_setting_to_update.update(
                email_type=email_type, role=role, send_email_to_role=send_email_to_role
            )

            # Get newly updated mapping
            email_setting = EmailSettings.objects.get(id=setting_id)

            return JsonResponse(
                data={
                    "id": email_setting.id,
                    "email_type": email_setting.email_type,
                    "role": email_setting.role,
                    "send_email_to_role": email_setting.send_email_to_role,
                }
            )

        return HttpResponse(status=400)

    except KeyError as exc:
        LOGGER.error("An error occurred when updating an email setting: %s", exc)


@csrf_exempt
@use_authentication
@tiering_admins_only
def clear_email_queue(request):
    """
    Clear all instances of a retry email in the scheduler's queue

    Accepts:
        * request: dict(email_type: string)

    Returns:
        * dict(num_jobs_cleared: int)
    """

    try:
        data = json.load(request)
        email_type = data["email_type"]
        job_name = ""
        num_jobs_cleared = 0

        if email_type == "update":
            job_name = FAILED_UPDATE_JOB_NAME
        elif email_type == "ingest":
            job_name = FAILED_INGEST_JOB_NAME

        scheduler = django_rq.get_scheduler("default")
        jobs = scheduler.get_jobs()
        for job in jobs:
            if "job_name" in job.meta and job.meta["job_name"] == job_name:
                job.delete()
                num_jobs_cleared += 1

        return JsonResponse(data={"num_jobs_cleared": num_jobs_cleared})

    except KeyError as exc:
        LOGGER.error("An error occurred when clearing email queue: %s", exc)


@job_decorator("default")
def update_crm_mappings_from_excel_wrapper(user_file, excel_file_path, user_email_list):
    """
    DEPRECATED DUE TO PMO-1053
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

        update_crm_mappings_from_excel(user_email_list, excel_file_path)

    except Exception as err:
        LOGGER.error("Error in crm mappings update from file:\n%s", err)


@csrf_exempt
@use_authentication
@tiering_admins_only
def update_crm_mappings(request):
    """
    DEPRECATED DUE TO PMO-1053
    View to update CRM-to-Tiering mappings from user-specified Excel.
    Endpoint verifies user-provided Excel file.
    """

    f = request.FILES["file"]

    # Copy the file so that the api Docker service has it.
    dest_filename = CRM_TIERING_MAPPING_EXCEL
    copy_user_crm_mapping_file(f, dest_filename)

    use_email = getattr(request, "user") and (str(request.user) != "AnonymousUser")
    user_email_list = [str(request.user)] if use_email else []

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
                meta={"job_name": CRM_MAPPING_IMPORT_JOB_NAME},
            )

        except Exception as err:
            LOGGER.error("Error in crm mappings update from file:\n%s", err)
            return HttpResponse(status=502)

    return HttpResponse(status=200) if dest_filename != "" else HttpResponse(status=404)
