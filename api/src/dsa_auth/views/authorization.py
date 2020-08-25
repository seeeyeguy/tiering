import logging
import json

from django.contrib.auth.models import User
from django.views.decorators.csrf import csrf_exempt
from django.http import HttpResponse, JsonResponse

from dsa_auth.models import AdditionalUserInfo
from tiering.settings import (
    MODE,
    USE_SIGN_IN,
    GROUP_TIERING_ADMINS,
    GROUP_TIERING_USERS,
)

LOGGER = logging.getLogger(__name__)


@csrf_exempt
def get_is_admin(request):
    """ Determine if user is Tiering Admin """

    if not USE_SIGN_IN and MODE == "dev":
        LOGGER.info("In development mode, configured to not use authorization.")
        return JsonResponse(data={"is_admin": True})

    try:
        additional_user_info = AdditionalUserInfo.objects.get(user=request.user)
        if GROUP_TIERING_ADMINS in additional_user_info.member_of:
            return JsonResponse(data={"is_admin": True})
        else:
            return JsonResponse(data={"is_admin": False})

    except AdditionalUserInfo.DoesNotExist:
        return HttpResponse(
            "Could not process request, user lacks group membership claims", status=401
        )

    return HttpResponse("An unexpected error occurred", status=500)


@csrf_exempt
def get_is_user(request):
    """ Determine if user is Tiering User """

    if not USE_SIGN_IN and MODE == "dev":
        LOGGER.info("In development mode, configured to not use authorization.")
        return JsonResponse(data={"is_user": True})

    try:
        additional_user_info = AdditionalUserInfo.objects.get(user=request.user)
        if GROUP_TIERING_USERS in additional_user_info.member_of:
            return JsonResponse(data={"is_user": True})
        else:
            return JsonResponse(data={"is_user": False})

    except AdditionalUserInfo.DoesNotExist:
        return HttpResponse(
            "Could not process request, user lacks group membership claims", status=401
        )

    return HttpResponse("An unexpected error occurred", status=500)

