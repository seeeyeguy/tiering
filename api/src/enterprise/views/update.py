import json
import logging

from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt

from dsa_auth.decorators import tiering_admins_only, use_authentication
from tiering.models.EnterpriseTiering import EnterpriseTiering
from tiering.models.EnterprisePAMapping import EnterprisePAMapping
from tiering.utils.enterprise_utils import update_tiering_program

LOGGER = logging.getLogger(__name__)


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

        for mapping in etr_pa_mappings_in_record:
            # Delete existing mapping from the database.
            if mapping.id:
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
