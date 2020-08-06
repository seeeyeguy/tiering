import logging
import os
from django.contrib.auth.decorators import login_required
from django.http import HttpResponse
from functools import wraps

from tiering.settings import MODE, USE_SIGN_IN

LOGGER = logging.getLogger(__name__)


def use_authentication(view_handler):
    """ Simple decorator that ensures API server is either
        configured for dev dummy authentication or that the
        user is Authenticated.
        
        If the answer to either of those questions is YES, the
        decorated view executes normally.
        
        If the answer to both of those questions is NO, the
        decorated view is aborted and the user recieves an
        HTTP Error 401 (Unauthorized) """

    @wraps(view_handler)
    def wrapper(request, *args, **kwargs):
        # Case running in dev mode without sign-in
        if not USE_SIGN_IN and MODE == "dev":
            LOGGER.info(
                "Configured to not use sign in. Executiong %s normally.",
                str(view_handler),
            )
            return view_handler(request, *args, **kwargs)

        # Running with sign-in, verify anyone is logged in
        elif not request.user.is_anonymous:
            if request.user.is_authenticated:
                LOGGER.info(
                    "User %s is authenticated, passing %s to Django's `login_required` decorator.",
                    str(request.user),
                    str(view_handler),
                )
                return login_required(view_handler)(request, *args, **kwargs)
            else:
                LOGGER.error("User not authenticated. Aborting request!")
                return HttpResponse(
                    "Could not process request, user is not Authenticated", status=401
                )

        # User was anonymous (meaning not signed-in, likely due to spoofing API)
        LOGGER.error("No one is logged in. Aborting request!")
        return HttpResponse(
            "Could not process request, user is not Authenticated", status=401
        )

        # return HttpResponseRedirect("/")

    return wrapper

