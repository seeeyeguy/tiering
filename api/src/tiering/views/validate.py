import json
import logging

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt

from dsa_auth.decorators import tiering_admins_only, use_authentication
from tiering.models.CRMTieringMapping import CRMTieringMapping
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
