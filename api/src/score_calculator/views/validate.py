import json
import logging

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status
import reversion

from dsa_auth.decorators import tiering_users_only, use_authentication
from score_calculator.models.ProjectTable import ProjectTable, SOURCE_USER_ENTERED

LOGGER = logging.getLogger(__name__)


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

    name = data["proj_description"]
    pa = data["pa_number"]

    # Case either option blank
    if not name or not pa:
        return HttpResponse(
            f"Neither name nor PA may be blank!", status=status.HTTP_400_BAD_REQUEST
        )

    matchingName = ProjectTable.objects.filter(proj_description=name)
    matchingPA = ProjectTable.objects.filter(pa_number=pa)
    matchingNameAndPA = ProjectTable.objects.filter(proj_description=name, pa_number=pa)

    # Case never-before-seen Name & PA (gold star!)
    if len(matchingName) == 0 and len(matchingPA) == 0 and len(matchingNameAndPA) == 0:
        return HttpResponse(status=status.HTTP_200_OK)

    # Case name already in use
    elif (
        len(matchingName) != 0 and len(matchingPA) == 0 and len(matchingNameAndPA) == 0
    ):
        return HttpResponse(
            f"Another project with name '{name}' already exists.",
            status=status.HTTP_300_MULTIPLE_CHOICES,
        )

    # Case PA already in use
    elif (
        len(matchingName) == 0 and len(matchingPA) != 0 and len(matchingNameAndPA) == 0
    ):
        return HttpResponse(
            f"Another project with PA number '{pa}' already exists.",
            status=status.HTTP_300_MULTIPLE_CHOICES,
        )

    # Case name and PA already in use, but not together
    elif (
        len(matchingName) != 0 and len(matchingPA) != 0 and len(matchingNameAndPA) == 0
    ):
        return HttpResponse(
            f"Projects with PA number '{pa}' and projects with name '{name}' already exists.",
            status=status.HTTP_300_MULTIPLE_CHOICES,
        )

    # Case PA already in use
    elif len(matchingNameAndPA) != 0:
        return HttpResponse(
            f"Another project with PA number '{pa}' and name '{name}' already exists.",
            status=status.HTTP_409_CONFLICT,
        )

    # I don't think this case exists?
    else:
        return HttpResponse(
            "Unexpected error occured.", status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
