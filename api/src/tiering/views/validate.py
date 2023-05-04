import json
import logging

from django.forms.models import model_to_dict
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status

from dsa_auth.decorators import tiering_admins_only, use_authentication
from tiering.models.PIMIngestFilters import PIMIngestFilters
from tiering.models.CRMTieringMapping import CRMTieringMapping
from tiering.models.PMEOMDTieringMapping import PMEOMDTieringMapping
from tiering.models.OrgDataDropdownOptions import OrgDataDropdownOptions
from tiering.models.EnterpriseTiering import EnterpriseTiering
from tiering.models.EnterprisePAMapping import EnterprisePAMapping
from tiering.scripts.load_crm_tiering_mappings import (
    CRM_TIERING_MAPPING_EXCEL,
    validate_crm_tiering_mappings,
)

LOGGER = logging.getLogger(__name__)


@csrf_exempt
@use_authentication
@tiering_admins_only
def validate_crm_mappings(request):
    """
    DEPRECATED DUE TO PMO-1053
    View to validate format of user-provided Excel file with updated
    CRM mappings.
    """

    filepath = CRM_TIERING_MAPPING_EXCEL

    check = False
    err_msg = ""

    if filepath != "":
        try:
            check, err_msg = validate_crm_tiering_mappings(filepath)
        except Exception as err:
            LOGGER.error("Error in CRM mappings file validation:\n%s", err)
            return HttpResponse(status=502)
    else:
        return HttpResponse(status=404)

    return JsonResponse({"status": check, "error": err_msg})


@csrf_exempt
@use_authentication
@tiering_admins_only
def validate_duplicate_crm_mapping(request):
    """ View to determine any duplicate CRM Mappings. """

    data = json.load(request)

    try:

        mapping_id = data["mapping_id"]
        crm_value = data["crm_value"]

        # Find mapping with matching crm value, excluding the current mapping itself
        matching_crm_value = CRMTieringMapping.objects.filter(
            crm_value=crm_value
        ).exclude(id=mapping_id)

        if matching_crm_value:
            return JsonResponse(400)

        return HttpResponse(200)

    except Exception as err:
        LOGGER.error("Error when validating CRM Mapping: %s", err)
        return HttpResponse(400)


@csrf_exempt
@use_authentication
@tiering_admins_only
def validate_duplicate_pmeo_mapping(request):
    """
    View to determine any duplicate PMEO Mappings.

    Accepts:
        * request dict(
              mapping_id (int): ID of current mapping.
              pmeo_value (string): Value from PMEOMD to be validated.
          )

    Returns:
        * if no duplicate mapping: HttpResponse(200)
          if duplicate mapping exists: HttpResponse(400)

    """

    data = json.load(request)

    try:

        mapping_id = data["mapping_id"]
        pmeo_value = data["pmeo_value"]
        matching_pmeo_value = ""

        # Find mapping with matching pmeo value, excluding the current mapping itself
        if mapping_id:
            matching_pmeo_value = PMEOMDTieringMapping.objects.filter(
                pmeo_value=pmeo_value
            ).exclude(id=mapping_id)
        else:
            matching_pmeo_value = PMEOMDTieringMapping.objects.filter(
                pmeo_value=pmeo_value
            )

        if matching_pmeo_value:
            return HttpResponse(400)

        return HttpResponse(200)

    except Exception as err:
        LOGGER.error("Error when validating PMEO Mapping: %s", err)
        return HttpResponse(400)


@csrf_exempt
@use_authentication
@tiering_admins_only
def validate_duplicate_org_data(request):
    """
    View to determine any duplicate Org data rows.

    Accepts:
        * request dict(
              orgdata_id (int): ID of current org data row.
              sector (string): New sector for org data row.
              division (string): New division for org data row.
          )

    Returns:
        * if no duplicate org data row exists: HttpResponse(200)
          if duplicate org data row exists: HttpResponse(400)

    """

    data = json.load(request)

    try:

        orgdata_id = data["orgdata_id"]
        sector = data["sector"]
        division = data["division"]
        existing_org_data_row = ""

        # Find mapping with matching pmeo value, excluding the current mapping itself
        if orgdata_id:
            existing_org_data_row = OrgDataDropdownOptions.objects.filter(
                sector=sector, division=division
            ).exclude(id=orgdata_id)
        else:
            existing_org_data_row = OrgDataDropdownOptions.objects.filter(
                sector=sector, division=division
            )

        if existing_org_data_row:
            return HttpResponse(400)

        return HttpResponse(200)

    except Exception as err:
        LOGGER.error("Error when validating existing org data: %s", err)
        return HttpResponse(400)


@csrf_exempt
@use_authentication
@tiering_admins_only
def validate_duplicate_pim_filter(request):
    """ View to determine any duplicate PIM filters. """

    data = json.load(request)

    try:

        filter_id = data["filter_id"]
        pim_filter = data["pim_filter"]
        pim_filter_value = data["pim_filter_value"]

        # Look for duplicate filter with matching fields, excluding the current
        # filter itself.
        matching_pim_filter = PIMIngestFilters.objects.filter(
            pim_filter=pim_filter, pim_filter_value=pim_filter_value
        ).exclude(id=filter_id)

        # Do not add if duplicate filter or if trying to add/update/delete an
        # Invalid Formats filter.
        if matching_pim_filter or pim_filter == "Invalid Formats":
            return HttpResponse(400)

        return HttpResponse(200)

    except Exception as err:
        LOGGER.error("Error when validating PIM Filter: %s", err)
        return HttpResponse(400)


@csrf_exempt
@use_authentication
@tiering_admins_only
def validate_partial_etr(request):
    """
    Given an ETR Name, validates that this row could be created in Tiering without
    breaking any rules concerning ETR Name "constraints"

    Rules:
        * ETR Name cannot be blank
        * The entered ETR Name may not already exist within Tiering
    """

    data = json.load(request)

    LOGGER.info("Verify data can be used to make new enterprise record:")
    LOGGER.info(data)

    try:
        etr_name = data["etr_name"]

        return_response = ""

        # Case name is blank.
        if not etr_name.strip():
            return HttpResponse(
                f"Enterprise Name cannot be blank!", status=status.HTTP_400_BAD_REQUEST
            )

        matching_etr_name = EnterpriseTiering.objects.filter(etr_name=etr_name)

        # No matching enterprise record, can safely create new record.
        if not matching_etr_name.exists():
            return_response = HttpResponse(status=status.HTTP_200_OK)

        # Case name already in use
        elif matching_etr_name.exists():
            return_response = HttpResponse(
                f"Another enterprise record with name '{etr_name}' already exists.",
                status=status.HTTP_409_CONFLICT,
            )

        return return_response

    except EnterpriseTiering.DoesNotExist:
        return HttpResponse(400)


@csrf_exempt
@use_authentication
@tiering_admins_only
def validate_duplicate_etr_pa_mapping(request):
    """ View to determine any duplicate ETR PA Mappings. """

    data = json.load(request)

    try:

        pa_number = data["pa_number"]
        mapping_id = data["mapping_id"]
        etr_number = ""
        matching_pa_number = ""

        # Find mapping with matching PA Number, excluding the current mapping itself.
        if mapping_id:
            matching_pa_number = EnterprisePAMapping.objects.filter(
                pa_number=pa_number
            ).exclude(id=mapping_id)
        else:
            matching_pa_number = EnterprisePAMapping.objects.filter(pa_number=pa_number)

        for record in matching_pa_number:
            etr_number = model_to_dict(record)["etr_number"]

        if matching_pa_number:
            return JsonResponse({"etr_number": etr_number})

        return JsonResponse({"etr_number": ""})

    except Exception as err:
        LOGGER.error("Error when validating ETR PA Mapping: %s", err)
        return HttpResponse(400)
