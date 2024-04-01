import os
import logging

from django.db.models import Sum

from tiering.models import EnterpriseTiering as ETR
from tiering.models.pmeomdwh import PMEOMDWHMapping

LOGGER = logging.getLogger(__name__)


def get_if_pa_active(pa_number: str, segment: str):
    """Given some PA Number & Segment, check if it exists in PMEO MD
    and if so, if it is active.
    Returns content:
        - dict of format:
            {
                is_active: Boolean,
                is_active_locked: Boolean,
            }
    """

    # PMEO MD does not work in test mode.
    if os.getenv("ENV") == "test":
        return {"is_active": None, "is_active_locked": False}

    pmeo_query = PMEOMDWHMapping.objects.filter(project_id=pa_number, segment=segment)
    if pmeo_query.exists():
        # So far every entry only has 1 PA
        # If this ever changes Tiering might be in trouble.
        pmeo_row = pmeo_query[0]

        # pmeo_row.project_status is in ['active', 'inactive']
        return {
            "is_active": pmeo_row.project_status == "active",
            "is_active_locked": True,
        }

    return {"is_active": None, "is_active_locked": False}


def calculate_contract_value_for_enterprise_record(etr_id: int) -> float:
    """
    Calculates and returns the total contract value for an
    Enterprise Record for the associated program contract
    value data found in PMEO.

    Accepts:
        * etr_id (int): Primary key for EnterpriseRecord instance.
    Returns:
        * etr_contract_value (float): The total contract value for associated
                            programs of the ETR from the contract value data
                            found in PMEO.
    """
    try:
        # Get EnterpriseRecord instance.
        etr: ETR = ETR.objects.get(id=etr_id)
        # Construct list of pa numbers from the associated EnterprisePAMapping
        # instances.
        etr_program_pa_numbers: list = list(
            etr.enterprisepamapping_set.all().values_list("pa_number", flat=True)
        )
        # Calculate the contract value using an aggregate function on a filtered
        # set of data from PMEO using the list of pa numbers and store the result
        # in a dict.
        contract_value_agg_result: dict = PMEOMDWHMapping.objects.filter(
            project_id__in=etr_program_pa_numbers, contract_value__isnull=False
        ).aggregate(contract_value_total=Sum("contract_value"))
        # Store the aggregate result value in etr_contract_value
        etr_contract_value: float = contract_value_agg_result["contract_value_total"]
        return etr_contract_value
    except ETR.DoesNotExist as exc:
        error_message = f"ETR with id: {etr_id}, does not exist."
        LOGGER.error(error_message)
        raise Exception(error_message) from exc
    except Exception as exc:
        error_message = "An error ocurred when querying PMEO view."
        LOGGER.error(error_message)
        raise Exception(error_message) from exc
