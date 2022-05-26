import json
import logging

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status

from dsa_auth.decorators import tiering_users_only, use_authentication
from score_calculator.models.ProjectTable import ProjectTable

LOGGER = logging.getLogger(__name__)
PROGRAM_IRAD = ["Pgm", "IRAD"]
PROPOSAL = "Proposal"


@csrf_exempt
@use_authentication
@tiering_users_only
def validate_partial_project(request):
    """ Given a PA and Project Name, validates that this row could be
        created in Tiering without breaking any rules concerning Project
        Name & PA uniqueness "constraints" (which aren't actually database
        constraints due to how weird they are).

        Rules:
            *   Neither PA nor Name may be blank
            *   The entered combination of PA and Name may not already
                exist within Tiering (special error case)

        Warnings we must detect and report are as follows:
            *   One of (but NOT BOTH) PA or Name already exists in system,
                but the other is new/not-in-use
            *   Both PA and Name are in use in the system, but we do not
                have a record where this PA and Name are used together

        Errors we must detect and report are as follows:
            *   Either PA or Name blank
            *   This combination of PA and Name already in use in the
                system
    """

    data = json.load(request)

    LOGGER.info("Verify data can be used to make new project:")
    LOGGER.info(data)

    try:
        name = data["proj_description"]
        pa = data["pa_number"]

        # Case either option blank
        if not name.strip() or not pa.strip():
            return HttpResponse(
                f"Neither name nor PA may be blank!", status=status.HTTP_400_BAD_REQUEST
            )

        matching_name = ProjectTable.objects.filter(proj_description=name)
        matching_PA = ProjectTable.objects.filter(
            pa_number=pa, project_type__in=PROGRAM_IRAD
        )
        matching_name_and_PA = ProjectTable.objects.filter(
            proj_description=name, pa_number=pa, project_type__in=PROGRAM_IRAD
        )

        # For Pylint errors
        return_response = 0

        # Case never-before-seen Name & PA (gold star!)
        if (
            len(matching_name) == 0
            and len(matching_PA) == 0
            and len(matching_name_and_PA) == 0
        ):
            return_response = HttpResponse(status=status.HTTP_200_OK)

        # Case name already in use
        elif (
            len(matching_name) != 0
            and len(matching_PA) == 0
            and len(matching_name_and_PA) == 0
        ):
            return_response = HttpResponse(
                f"Another project with name '{name}' already exists.",
                status=status.HTTP_300_MULTIPLE_CHOICES,
            )

        # Case PA already in use
        elif (
            len(matching_name) == 0
            and len(matching_PA) != 0
            and len(matching_name_and_PA) == 0
        ):
            return_response = HttpResponse(
                f"Another Program/IRAD with PA number '{pa}' already exists.",
                status=status.HTTP_409_CONFLICT,
            )

        # Case name and PA already in use, but not together
        elif (
            len(matching_name) != 0
            and len(matching_PA) != 0
            and len(matching_name_and_PA) == 0
        ):
            # Pylint error fix
            response = (
                f"Projects with PA number '{pa}' and projects with"
                f" name '{name}' already exists."
            )
            return_response = HttpResponse(response, status=status.HTTP_409_CONFLICT)

        # Case PA already in use
        elif len(matching_name_and_PA) != 0:
            return_response = HttpResponse(
                (
                    f"Another Program/IRAD with PA number '{pa}' and name '{name}'"
                    f"already exists."
                ),
                status=status.HTTP_409_CONFLICT,
            )

        # I don't think this case exists?
        else:
            return_response = HttpResponse(
                "Unexpected error occured.",
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return return_response

    except ProjectTable.DoesNotExist:
        return JsonResponse(data={})


@csrf_exempt
@use_authentication
@tiering_users_only
def validate_partial_proposal_project(request):
    """ Given a CRM ID, validates that this row could be
        created in Tiering without breaking any rules concerning CRM ID
        uniqueness "constraints" (which aren't actually database
        constraints due to how weird they are).

        Rules:
            *   CRM ID may not be blank
            *   CRM ID does not exist in Tiering

        Warnings we must detect and report are as follows:
            *   CRM ID does not exist in the system
            *   CRM ID is in use in the system, but we do not
                have a record where it is used

        Errors we must detect and report are as follows:
            *   CRM ID must not be blank
            *   CRM ID already exist in the system
    """

    data = json.load(request)

    LOGGER.info("Verify data can be used to make new project:")
    LOGGER.info(data)

    try:
        crm = data["opportunity_id"]

        return_response = 0

        # Case option is blank
        if not crm.strip():
            return HttpResponse(
                f"CRM ID cannot be blank!", status=status.HTTP_400_BAD_REQUEST
            )

        matching_crm = ProjectTable.objects.filter(
            opportunity_id=crm, project_type=PROPOSAL
        )

        # Case never-before-seen Crm Id
        if len(matching_crm) == 0:
            return_response = HttpResponse(status=status.HTTP_200_OK)

        # Case Crm Id already in use
        else:
            return_response = HttpResponse(
                f"Another Opportunity with CRM ID '{crm}' already exists.",
                status=status.HTTP_409_CONFLICT,
            )

        return return_response

    except ProjectTable.DoesNotExist:
        return JsonResponse(data={})
