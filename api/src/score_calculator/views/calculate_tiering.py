import json
import logging

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from dsa_auth.decorators import tiering_users_only, use_authentication
from score_calculator.models.ProjectTable import ProjectTable, SOURCE_USER_ENTERED
import score_calculator.utils.tiering_calculation as tiering_calculator
from tiering.controllers.job_queue import enqueue_job
from tiering.utils.model_utils import update_model_from_dict
from score_calculator.scripts.tiering_populate_from_pmeo import get_manager_fields

LOGGER = logging.getLogger(__name__)


def remove_keys_from_dict(dictionary, keys):
    """ Helper Function.
        Given a dictionary and a list of keys, remove any of those keys
        that exist in the dictionary. """

    for key in keys:
        if key in dictionary:
            del dictionary[key]

    return dictionary


@csrf_exempt
@use_authentication
@tiering_users_only
def calculate_tiering(request):
    """ View to perform Tiering Calculation & saving of new/edited projects.
        Endpoint also kicks off Post-Save workflows concerning emails."""

    data = json.load(request)
    save = data["save"] if "save" in data else False

    data = remove_keys_from_dict(data, ["save"])

    save_as_new = False
    if "forceCreateNew" in data and data["forceCreateNew"]:
        save_as_new = True
        data = remove_keys_from_dict(data, ["project", "forceCreateNew"])

    LOGGER.info("--- Incoming project (dict) ---")
    LOGGER.info(data)
    LOGGER.info("-------------------------------")

    for key in [
        "irad_current_fy_cost",
        "annual_revenue_in_millions",
        "annual_oi_annual_gross_margin_in_millions",
    ]:
        if key not in data or data[key] == "NaN":
            data[key] = None
        elif data[key] is not None:
            data[key] = float(data[key])

    LOGGER.info("save_as_new = %s", save_as_new)

    if not save_as_new:
        try:
            # Get if already exists
            project = ProjectTable.objects.get(id=data["project"])

            data = remove_keys_from_dict(data, ["project"])

            if "original_source" not in data:
                data["original_source"] = SOURCE_USER_ENTERED

            update_model_from_dict(project, data, commit=False)

        except ProjectTable.DoesNotExist:
            data = remove_keys_from_dict(data, ["save", "project"])

            # Else create new
            save_as_new = True
        except KeyError:
            data = remove_keys_from_dict(data, ["save", "forceCreateNew"])

            project = ProjectTable(**data)

    if save_as_new:
        # Ensure this is a __new__ project
        data = remove_keys_from_dict(data, ["project"])
        project = ProjectTable(**data)

    results = tiering_calculator.calculate_tiering(
        project, save=save, save_as_new=save_as_new
    )

    # Update manager fields on Tiering from PMEO upon save
    project = ProjectTable(**data)
    manager_fields = get_manager_fields(project.pa_number)
    project.finance_manager = manager_fields["finance_manager"]
    project.contracts_manager = manager_fields["contract_manager"]
    project.program_manager = manager_fields["project_manager"]
    project.save_without_date_update()

    if save:
        enqueue_job(project.id)

    return JsonResponse(results)
