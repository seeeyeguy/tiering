import logging

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt

from dsa_auth.decorators import (
    tiering_admins_only,
    use_authentication,
)
from tiering.scripts.load_crm_tiering_mappings import (
    CRM_TIERING_MAPPING_EXCEL,
    validate_crm_tiering_mappings,
)

LOGGER = logging.getLogger(__name__)


@csrf_exempt
@use_authentication
@tiering_admins_only
def validate_crm_mappings(request):
    """ View to validate format of user-provided Excel file with updated
        CRM mappings. """

    filepath = CRM_TIERING_MAPPING_EXCEL
    LOGGER.info("--- Validating CRM Mapping Updates ---")
    LOGGER.info(request)
    LOGGER.info(filepath)
    LOGGER.info("---------------------------------------")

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

    return JsonResponse({
        "status": check,
        "error": err_msg,
    })
