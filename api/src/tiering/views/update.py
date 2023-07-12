import json
import logging
from datetime import timedelta

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
import django_rq
from django_rq import job as job_decorator

from dsa_auth.decorators import tiering_admins_only, use_authentication
from score_calculator.models.ProjectTable import ProjectTable, SOURCE_USER_ENTERED
from score_calculator.utils.tiering_calculation import save_project

from tiering.models.PIMIngestFilters import PIMIngestFilters
from tiering.models.UsePIMIngestFilters import UsePIMIngestFilters
from tiering.models.CRMTieringMapping import CRMTieringMapping
from tiering.models.PMEOMDTieringMapping import PMEOMDTieringMapping
from tiering.models.EmailSettings import EmailSettings
from tiering.models.OrgDataDropdownOptions import OrgDataDropdownOptions
from tiering.models.EnterpriseTiering import EnterpriseTiering
from tiering.models.EnterprisePAMapping import EnterprisePAMapping
from tiering.utils.enterprise_utils import update_tiering_program
from tiering.utils.model_utils import update_model_from_dict

from tiering.scripts.load_crm_tiering_mappings import (
    CRM_TIERING_MAPPING_EXCEL,
    update_crm_mappings_from_excel,
)

from tiering.utils.pim_filter_exceptions import PIMIngestFiltersUpsertError
from tiering.utils.crm_exceptions import CRMMappingUpsertError
from tiering.utils.email_settings_exceptions import EmailSettingsUpsertError

# pylint: disable=too-many-lines

LOGGER = logging.getLogger(__name__)

NUM_MIN_DELAY = 1  # Minutes to schedule CRM Mapping update
CRM_MAPPING_IMPORT_JOB_NAME = "crm_mapping_update"
FAILED_UPDATE_JOB_NAME = "retry_failed_update"
FAILED_INGEST_JOB_NAME = "retry_failed_ingest"
ETR_NUMBER_BASE = 10000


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
def upsert_pmeo_mapping(request):
    """
    Create/Update/Delete an instance of a PMEO mapping in the db

    Accepts:
        * request dict(
              mapping_id (int): ID of current mapping (Used for updating and deleting).
              pmeo_field (string): Type of field to be mapped.
              pmeo_value (string): Value from PMEOMD to be mapped.
              tiering_ui_value (string): Value that pmeo_value will be mapped to.
              delete_mapping (bool): Determines whether the mapping should be deleted.
          )

    Returns:
        * if deleting a mapping:
            dict("id": int)
        * if adding/updating a mapping:
            dict(
                "id": int,
                "pmeo_field": string,
                "pmeo_value": string,
                "tiering_ui_value": string,
            )
    """

    try:

        data = json.load(request)

        mapping_id = data["mapping_id"]
        pmeo_field = data["pmeo_field"]
        pmeo_value = data["pmeo_value"].strip()
        tiering_ui_value = data["tiering_ui_value"].strip()
        delete_mapping = data["delete_mapping"]

        # Delete existing mapping from the database
        if delete_mapping and mapping_id:
            PMEOMDTieringMapping.objects.filter(id=mapping_id).delete()
            return JsonResponse(data={"id": mapping_id}, safe=False)

        # Verify we are not creating/updating a mapping with any empty strings
        if not (pmeo_field and pmeo_value and tiering_ui_value):
            return HttpResponse(status=400)

        # Find mapping with matching pmeo value, excluding the current mapping itself
        matching_pmeo_value = PMEOMDTieringMapping.objects.filter(
            pmeo_value=pmeo_value
        ).exclude(id=mapping_id)

        # Update existing mapping
        if mapping_id:
            # Check if there is an existing mapping with matching id
            matching_id = PMEOMDTieringMapping.objects.filter(id=mapping_id)

            # Update existing mapping with matching id if no duplicate mapping found
            if matching_id.exists() and not matching_pmeo_value.exists():
                matching_id.update(
                    pmeo_field=pmeo_field,
                    pmeo_value=pmeo_value,
                    tiering_ui_value=tiering_ui_value,
                )

                # Get newly updated mapping
                updated_mapping = PMEOMDTieringMapping.objects.get(id=mapping_id)

                return JsonResponse(
                    data={
                        "id": updated_mapping.id,
                        "pmeo_field": updated_mapping.pmeo_field,
                        "pmeo_value": updated_mapping.pmeo_value,
                        "tiering_ui_value": updated_mapping.tiering_ui_value,
                    }
                )

        # Create new mapping
        if not matching_pmeo_value.exists():
            new_mapping = PMEOMDTieringMapping.objects.create(
                pmeo_field=pmeo_field,
                pmeo_value=pmeo_value,
                tiering_ui_value=tiering_ui_value,
            )

            return JsonResponse(
                data={
                    "id": new_mapping.id,
                    "pmeo_field": new_mapping.pmeo_field,
                    "pmeo_value": new_mapping.pmeo_value,
                    "tiering_ui_value": new_mapping.tiering_ui_value,
                }
            )

        return HttpResponse(status=400)

    except KeyError as exc:
        LOGGER.error("An error occurred when upserting a pmeo mapping: %s", exc)
        return HttpResponse(status=400)


@csrf_exempt
@use_authentication
@tiering_admins_only
def upsert_pim_filter(request):
    """
    Create/Update/Delete an instance of a PIM filter in the db

    Accepts:
        * request dict(
              filter_id: int,
              pim_filter: string
              pim_filter_value: string
              delete_filter: bool
        )

    Returns:
        * if deleting a filter:
            dict(id: int)
        * if adding/updating a filter:
            dict(
                id: int,
                pim_filter: string,
                pim_filter_value: string,
            )
    """

    try:

        data = json.load(request)

        filter_id = data["filter_id"]
        pim_filter = data["pim_filter"]
        pim_filter_value = data["pim_filter_value"].strip()
        delete_filter = data["delete_filter"]

        # Delete existing filter from the database.
        if delete_filter and filter_id:
            PIMIngestFilters.objects.filter(id=filter_id).delete()
            return JsonResponse(data={"id": filter_id}, safe=False)

        # Verify we are not creating/updating a filter with any empty strings.
        if not (pim_filter and pim_filter_value):
            raise PIMIngestFiltersUpsertError(
                "Can't create/update a filter with an empty string for any values."
            )

        # Find filter with matching pim filter and pim filter value, excluding the
        # current filter itself.
        matching_pim_filter = PIMIngestFilters.objects.filter(
            pim_filter=pim_filter, pim_filter_value=pim_filter_value
        ).exclude(id=filter_id)

        # Update existing filter.
        if filter_id:
            # Check if there is an existing filter with matching id.
            filter_to_update = PIMIngestFilters.objects.filter(id=filter_id)

            # Update existing filter with matching id if no duplicate filter found.
            if filter_to_update.exists() and not matching_pim_filter.exists():
                filter_to_update.update(
                    pim_filter=pim_filter, pim_filter_value=pim_filter_value
                )

                # Get newly updated filter.
                updated_filter = PIMIngestFilters.objects.get(id=filter_id)

                return JsonResponse(
                    data={
                        "id": updated_filter.id,
                        "pim_filter": updated_filter.pim_filter,
                        "pim_filter_value": updated_filter.pim_filter_value,
                    }
                )

        # Create new filter.
        if not matching_pim_filter.exists():
            new_filter = PIMIngestFilters.objects.create(
                pim_filter=pim_filter, pim_filter_value=pim_filter_value
            )

            return JsonResponse(
                data={
                    "id": new_filter.id,
                    "pim_filter": new_filter.pim_filter,
                    "pim_filter_value": new_filter.pim_filter_value,
                }
            )

        return HttpResponse(status=400)

    except KeyError as exc:
        LOGGER.error("An error occurred when upserting a pim filter: %s", exc)


@csrf_exempt
@use_authentication
@tiering_admins_only
def update_use_pim_filter(request):
    """
    Update a boolean value of the UsePIMIngestFilters database.

    Accepts:
        * request: dict(
            "use_filter_id": int,
            "pim_filter": string,
            "use_pim_filter": bool,
          )

    Returns:
        * dict(
            "id": int,
            "pim_filter": string,
            "use_pim_filter": bool,
          )
    """

    try:

        data = json.load(request)

        use_filter_id = data["use_filter_id"]
        pim_filter = data["pim_filter"]
        use_pim_filter = data["use_pim_filter"]

        # Find PIM filter with matching id to update
        use_filter_to_update = UsePIMIngestFilters.objects.filter(id=use_filter_id)

        # Update existing PIM filter with matching id
        if use_filter_to_update.exists():
            use_filter_to_update.update(
                pim_filter=pim_filter, use_pim_filter=use_pim_filter
            )

            # Get newly updated mapping
            use_filter = UsePIMIngestFilters.objects.get(id=use_filter_id)

            return JsonResponse(
                data={
                    "id": use_filter.id,
                    "pim_filter": use_filter.pim_filter,
                    "use_pim_filter": use_filter.use_pim_filter,
                }
            )

        return HttpResponse(status=400)

    except KeyError as exc:
        LOGGER.error("An error occurred when updating usage of a PIM Filter: %s", exc)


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


@csrf_exempt
@use_authentication
@tiering_admins_only
def upsert_org_data(request):
    """
    Create/Update/Delete an instance of org data in the db

    Accepts:
        * request dict(
              orgdata_id (int): ID of current org data row (For updating and deleting).
              sector (string): New sector for org data row.
              division (string): New division for org data row.
              delete_org_data (bool): Determines whether the current org data row should
                  be deleted.
          )

    Returns:
        * if deleting a mapping:
            dict("id": int)
        * if adding/updating a mapping:
            dict(
                "id": int,
                "sector": string,
                "division": string,
            )
    """

    try:

        data = json.load(request)

        orgdata_id = data["orgdata_id"]
        sector = data["sector"].strip()
        division = data["division"].strip()
        delete_orgdata = data["delete_orgdata"]

        # Delete existing org data row from the database
        if delete_orgdata and orgdata_id:
            OrgDataDropdownOptions.objects.filter(id=orgdata_id).delete()
            return JsonResponse(data={"id": orgdata_id}, safe=False)

        # Verify we are not creating/updating an org data row with any empty strings.
        if not (sector and division):
            return HttpResponse(status=400)

        # Create a new org data row or update an existing row.
        return add_or_update_org_data(orgdata_id, sector, division)

    except (KeyError) as exc:
        LOGGER.error("An error occurred when upserting a org data row: %s", exc)
        return HttpResponse(status=400)


def add_or_update_org_data(orgdata_id, sector, division):
    """
    Create a new instance or update an existing row of org data in the db.

    Accepts:
        * orgdata_id (int): ID of current org data row (For updating).
        * sector (string): Sector for org data row.
        * division (string): Division for org data row.

    Returns:
        * dict(
              "id": int,
              "sector": string,
              "division": string,
          )
    """

    # Find org data row with matching sector and division, excluding the current
    # org data row itself.
    matching_orgdata_row = OrgDataDropdownOptions.objects.filter(
        sector=sector, division=division
    ).exclude(id=orgdata_id)

    # Update existing org data row.
    if orgdata_id:
        # Check if there is an existing org data row with matching id.
        existing_orgdata_row = OrgDataDropdownOptions.objects.filter(id=orgdata_id)

        # Update existing org data row if no duplicate org data found.
        if existing_orgdata_row.exists() and not matching_orgdata_row.exists():
            existing_orgdata_row.update(sector=sector, division=division)

            # Get newly updated org data.
            updated_orgdata_row = OrgDataDropdownOptions.objects.get(id=orgdata_id)

            return JsonResponse(
                data={
                    "id": updated_orgdata_row.id,
                    "sector": updated_orgdata_row.sector,
                    "division": updated_orgdata_row.division,
                }
            )

        return HttpResponse(status=400)

    if not matching_orgdata_row.exists():
        new_orgdata = OrgDataDropdownOptions.objects.create(
            sector=sector, division=division
        )

        return JsonResponse(
            data={
                "id": new_orgdata.id,
                "sector": new_orgdata.sector,
                "division": new_orgdata.division,
            }
        )

    return HttpResponse(status=400)


@csrf_exempt
@use_authentication
@tiering_admins_only
def save_enterprise(request):
    """ View to perform Enterprise saving of new/edited records. """
    data = json.load(request)

    save_as_new = False

    if "forceCreateNew" in data and data["forceCreateNew"]:
        save_as_new = True
        del data["enterprise"]
        del data["forceCreateNew"]

    LOGGER.info("--- Incoming project (dict) ---")
    LOGGER.info(data)
    LOGGER.info("-------------------------------")

    LOGGER.info("save_as_new = %s", save_as_new)

    # Check for duplicate record with ETR Name.
    current_etr_name = data["etr_name"]

    try:

        if not save_as_new:
            # Save existing record.
            etr_id = data["enterprise"]

            # Check if ETR name already exists when saving an existing record.
            record_with_name_exists = (
                EnterpriseTiering.objects.filter(etr_name=current_etr_name)
                .exclude(id=etr_id)
                .exists()
            )
            if record_with_name_exists:
                return HttpResponse(status=400)

            # No duplicate(s), can properly save.
            record = EnterpriseTiering.objects.get(id=etr_id)

            del data["enterprise"]

            if "original_source" not in data:
                data["original_source"] = SOURCE_USER_ENTERED

            update_model_from_dict(record, data, commit=False)

            save_project(record, is_enterprise=True)

            # Get ETR PA Mappings for current Enterprise record.
            etr_pa_mappings_in_record = EnterprisePAMapping.objects.filter(
                etr_number=record.etr_number
            )

            etr_tier = record.etr_tier
            etr_is_active = record.etr_is_active
            for mapping in etr_pa_mappings_in_record:
                # Update the override tier with etr tier and whether or not it is
                # associated with an etr if it exists in program Tiering.
                if mapping.program_in_tiering:
                    if etr_is_active:
                        update_tiering_program(
                            mapping.pa_number, etr_tier, current_etr_name
                        )
                    else:
                        update_tiering_program(mapping.pa_number, None, None)

            return JsonResponse({"etr_id": record.id}, status=200, safe=False)

        # Save new record.
        # Check if ETR Name already exists when saving a new record.
        record_with_name_exists = EnterpriseTiering.objects.filter(
            etr_name=current_etr_name
        ).exists()

        if record_with_name_exists:
            return HttpResponse(status=400)

        # No duplicate(s), can properly save.
        record = EnterpriseTiering(**data)

        save_project(record, save_as_new, is_enterprise=True)

        return JsonResponse({"etr_id": record.id}, status=200, safe=False)

    except EnterpriseTiering.DoesNotExist:
        LOGGER.error("EnterpriseTiering Object with that ETR ID does not exist")
        return HttpResponse(status=400)
    except Exception as err:
        LOGGER.error(
            "The following error occurred when saving Enterprise data: %s", err
        )
        return HttpResponse(status=400)


@csrf_exempt
@use_authentication
@tiering_admins_only
def delete_enterprise_record(request):
    """ Delete an Enterprise Record and all its associated ETR PA Mappings.

    Accepts:
        * etr_id (int): ID of Enterprise Record to delete.

    Returns:
        * N/A
    """
    try:

        data = json.load(request)
        etr_id = data["etr_id"]

        record = EnterpriseTiering.objects.get(id=etr_id)
        LOGGER.info("Deleting ETR Record '%s'...", record)

        # Get ETR PA Mappings for current Enterprise record.
        etr_pa_mappings_in_record = EnterprisePAMapping.objects.filter(
            etr_number=record.etr_number
        )

        # Delete existing mappings from the database.
        for mapping in etr_pa_mappings_in_record:
            EnterprisePAMapping.objects.filter(id=mapping.id).delete()

            # Update the override tier of program with corresponding PA Number and
            # whether or not it is associated with an etr if it exists in program
            # Tiering.
            if mapping.program_in_tiering:
                update_tiering_program(mapping.pa_number, None, None)

        record.delete()

        return HttpResponse(status=200)

    except EnterpriseTiering.DoesNotExist:
        LOGGER.error("EnterpriseTiering Object with that ETR ID does not exist")
        return HttpResponse(status=400)
    except Exception as err:
        LOGGER.error(
            "The following error occurred when deleting an Enterprise record: %s", err
        )
        return HttpResponse(status=400)


@csrf_exempt
@use_authentication
@tiering_admins_only
def upsert_etr_pa_mapping(request):
    """
    Create/Update/Delete an instance of an ETR PA mapping in the db

    Accepts:
        * mapping_id (int): EnterprisePAMapping row id.
        * etr_number (string): ETR Number for the Enterprise record the mapping is
          linked to.
        * pa_number (string):
            If updating/creating a mapping:
                * New PA Number for this specified EnterprisePAMapping row.
            If deleting a mapping:
                * Current PA Number for this specified EnterprisePAMapping row.
        * program_name (string):
            If updating/creating a mapping:
                * New Program Name for this specified EnterprisePAMapping row.
            If deleting a mapping:
                * Current Program Name for this specified EnterprisePAMapping row.
        * program_in_tiering (bool): Boolean describing if a Program with the current
          PA Number exists in Tiering.
        * delete_mapping (bool): Boolean describing whether or not to delete current
          mapping.
        * old_pa_number (string):
            If updating a mapping:
                * Previous PA Number of the mapping before it is updated.
            If creating/deleting a mapping:
                * Empty string.

    Returns:
        * if deleting a mapping:
            dict("id": int)
        * if adding/updating a mapping:
            dict(
                "id": int,
                "etr_number": string,
                "pa_number": string,
                "program_name": string,
                "program_in_tiering": bool,
            )
    """

    try:

        data = json.load(request)

        mapping_id = data["mapping_id"]
        etr_number = data["etr_number"]
        pa_number = data["pa_number"].strip()
        program_name = data["program_name"].strip()
        program_in_tiering = data["program_in_tiering"]
        delete_mapping = data["delete_mapping"]
        old_pa_number = data["old_pa_number"]

        # Delete existing mapping from the database.
        if delete_mapping and mapping_id:
            EnterprisePAMapping.objects.filter(id=mapping_id).delete()

            # Update the override tier of program with corresponding PA Number and
            # whether or not it is associated with an etr if it exists in program
            # Tiering.
            if program_in_tiering:
                update_tiering_program(pa_number, None, None)

            return JsonResponse(data={"id": mapping_id}, safe=False)

        # Verify we are not creating/updating a mapping with any empty strings.
        if not (etr_number and pa_number):
            return HttpResponse(status=400)

        # Find mapping with matching pa_number, excluding the
        # current mapping itself.
        duplicate_mapping = EnterprisePAMapping.objects.filter(
            pa_number=pa_number
        ).exclude(id=mapping_id)

        # Get Enterprise Tiering record with matching etr_number
        etr_record = EnterpriseTiering.objects.get(etr_number=etr_number)

        # Update existing mapping
        if mapping_id:
            # Check if there is an existing mapping with matching id.
            mapping_with_matching_id = EnterprisePAMapping.objects.filter(id=mapping_id)

            # Update existing mapping with matching id if no duplicate mapping found.
            if mapping_with_matching_id.exists() and not duplicate_mapping.exists():
                mapping_with_matching_id.update(
                    etr_number=etr_record.etr_number,
                    pa_number=pa_number,
                    program_name=program_name,
                    program_in_tiering=program_in_tiering,
                )

                # Get newly updated mapping.
                mapping = EnterprisePAMapping.objects.get(
                    id=mapping_id, pa_number=pa_number
                )

                # Update the override tier of program with corresponding PA Number and
                # whether or not it is associated with an etr if it exists in program
                # Tiering.
                if program_in_tiering:
                    etr_tier = etr_record.etr_tier
                    etr_name = etr_record.etr_name
                    update_tiering_program(pa_number, etr_tier, etr_name)

                # Update override tier of previously mapped program and whether or not
                # it is associated with an etr if it exists in program Tiering.
                previous_program_in_tiering = ProjectTable.objects.filter(
                    pa_number=old_pa_number
                )
                if (
                    previous_program_in_tiering.exists()
                    and not pa_number == old_pa_number
                ):
                    update_tiering_program(old_pa_number, None, None)

                return JsonResponse(
                    data={
                        "id": mapping.id,
                        "etr_number": etr_record.etr_number,
                        "pa_number": mapping.pa_number,
                        "program_name": mapping.program_name,
                        "program_in_tiering": mapping.program_in_tiering,
                    }
                )

        # Create new mapping.
        if not duplicate_mapping.exists():
            mapping = EnterprisePAMapping.objects.create(
                etr_number=etr_record,
                pa_number=pa_number,
                program_name=program_name,
                program_in_tiering=program_in_tiering,
            )
            # Update the override tier of program with corresponding PA Number and
            # whether or not it is associated with an etr if it exists in program
            # Tiering.
            if program_in_tiering:
                etr_record = EnterpriseTiering.objects.get(etr_number=etr_number)
                etr_tier = etr_record.etr_tier
                etr_name = etr_record.etr_name
                update_tiering_program(pa_number, etr_tier, etr_name)

            return JsonResponse(
                data={
                    "id": mapping.id,
                    "etr_number": etr_record.etr_number,
                    "pa_number": mapping.pa_number,
                    "program_name": mapping.program_name,
                    "program_in_tiering": mapping.program_in_tiering,
                }
            )

        return HttpResponse(status=400)

    except KeyError as exc:
        LOGGER.error("An error occurred when upserting an ETR PA mapping: %s", exc)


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
