from functools import wraps
import logging

from django.contrib.auth.models import User
from django.http import HttpResponse

from dsa_auth.models import AdditionalUserInfo
from tiering.settings import MODE, USE_SIGN_IN, GROUP_TIERING_USERS

LOGGER = logging.getLogger(__name__)


def tiering_users_only(view_handler):
    """ Decorator that ensures user is in the required tiering users group
        Process aborts/short-circuits and allows anyone through if USE_SIGN_IN is False and MODE is dev """

    @wraps(view_handler)
    def wrapper(request, *args, **kwargs):
        # Case running in dev mode without sign-in
        if not USE_SIGN_IN and MODE == "dev":
            LOGGER.info(
                "Configured to not use sign in. Executiong %s normally.",
                str(view_handler),
            )
            return view_handler(request, *args, **kwargs)

        # Running with sign-in, attempt to retrieve/validate user group claims
        try:
            additional_user_info = AdditionalUserInfo.objects.get(user=request.user)
            if GROUP_TIERING_USERS in additional_user_info.member_of or "USPBY1-Tiering_Users" in additional_user_info.member_of :
                LOGGER.info(
                    "User %s is authorized, executing %s.",
                    str(request.user),
                    str(view_handler),
                )

                return view_handler(request, *args, **kwargs)

        except AdditionalUserInfo.DoesNotExist:
            LOGGER.error(
                "User %s does not have additional claims info, denying request.",
                request.user,
            )
            return HttpResponse(
                "Could not process request, user lacks group membership claims",
                status=401,
            )

        # User was not in required group or something else went wrong.
        LOGGER.error("Could not authorize user. Aborting request!")
        return HttpResponse(
            "Could not process request, user is not Authorized", status=441
        )

    return wrapper
