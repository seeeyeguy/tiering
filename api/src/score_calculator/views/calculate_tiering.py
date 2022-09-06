import json
import logging

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework import serializers

from dsa_auth.decorators import tiering_users_only, use_authentication
from score_calculator.models.ProjectTable import ProjectTable, SOURCE_USER_ENTERED
import score_calculator.utils.tiering_calculation as tiering_calculator
from tiering.controllers.job_queue import enqueue_job
from tiering.utils.model_utils import update_model_from_dict
from tiering.utils.view_decorators import with_serializer

LOGGER = logging.getLogger(__name__)
PROGRAM_IRAD = ["Pgm", "IRAD"]
PROPOSAL = "Proposal"


def remove_keys_from_dict(dictionary, keys):
    """
    Helper Function.
    Given a dictionary and a list of keys, remove any of those keys
    that exist in the dictionary.
    """

    for key in keys:
        if key in dictionary:
            del dictionary[key]

    return dictionary


def check_pa_crm_duplicates(data, save_as_new):
    """
    This function compares the incoming PA Number and CRM ID to the current database
    PA Numbers and CRM IDs. If any duplicate is found, return an error and do not
    allow the user to save.
    """

    current_pa = data["pa_number"]
    current_op_id = data["opportunity_id"]
    project_type = data["project_type"]
    project_pa_exists = False
    project_op_id_exists = False

    if not save_as_new:
        project_id = data["project"]

        # Get if PA Number already exists for Programs/IRADs
        if current_pa and (project_type in PROGRAM_IRAD):
            project_pa_exists = (
                ProjectTable.objects.filter(
                    pa_number=current_pa, project_type__in=PROGRAM_IRAD
                )
                .exclude(id=project_id)
                .exists()
            )

        # Get if CRM ID already exists for Opportunities
        if current_op_id and project_type == PROPOSAL:
            project_op_id_exists = (
                ProjectTable.objects.filter(
                    opportunity_id=current_op_id, project_type=PROPOSAL
                )
                .exclude(id=project_id)
                .exists()
            )

    else:
        # Get if PA Number already exists
        if current_pa and (project_type in PROGRAM_IRAD):
            project_pa_exists = ProjectTable.objects.filter(
                pa_number=current_pa, project_type__in=PROGRAM_IRAD
            ).exists()

        # Get if CRM ID already exists
        if current_op_id and project_type == PROPOSAL:
            project_op_id_exists = ProjectTable.objects.filter(
                opportunity_id=current_op_id, project_type=PROPOSAL
            ).exists()

    if project_pa_exists:
        return JsonResponse({"exists": "pa", "status": 400})
    if project_op_id_exists:
        return JsonResponse({"exists": "crm", "status": 400})
    return None


@csrf_exempt
@use_authentication
@tiering_users_only
def calculate_tiering(request):
    """
    View to perform Tiering Calculation & saving of new/edited projects.
    Endpoint also kicks off Post-Save workflows concerning emails.
    """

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

            # Check for duplicate PA Number or CRM ID
            duplicates_exist = check_pa_crm_duplicates(data, save_as_new)

            if duplicates_exist:
                return duplicates_exist

            project_id = data["project"]

            # Get if project already exists
            project = ProjectTable.objects.get(id=project_id)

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
        # Check for duplicate PA Number or CRM ID
        duplicates_exist = check_pa_crm_duplicates(data, save_as_new)

        if duplicates_exist:
            return duplicates_exist

        # Ensure this is a __new__ project
        data = remove_keys_from_dict(data, ["project"])
        project = ProjectTable(**data)

    results = tiering_calculator.calculate_tiering(
        project, save=save, save_as_new=save_as_new
    )

    if save:
        enqueue_job(project.id)

    return JsonResponse(results)


class CalculateAutoTierRequest(serializers.Serializer):
    """ Base Serializer for Calculate Auto Tier """

    contract_type = serializers.CharField()
    contract_value = serializers.FloatField()
    start_date = serializers.DateTimeField()
    end_date = serializers.DateTimeField()


@csrf_exempt
@use_authentication
@tiering_users_only
@with_serializer(CalculateAutoTierRequest)
def calculate_auto_tier(_, body):
    """
    View to perform Tiering Auto-Tier Calculation for Program & IRAD
    projects.
    """

    LOGGER.info("--- Incoming data (dict) for Auto Tier Calculation ---")
    LOGGER.info(body)
    LOGGER.info("-------------------------------")

    auto_tier = tiering_calculator.calculate_auto_tier(
        body["contract_type"],
        body["contract_value"],
        body["start_date"],
        body["end_date"],
    )

    return JsonResponse(auto_tier, status=200, safe=False)
