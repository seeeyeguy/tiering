import logging
import os
from django.http import HttpResponse, HttpResponseRedirect
from functools import wraps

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
        # Check if API server is in mode "Use Sign In"
        use_sign_in = os.getenv("USE_SIGN_IN", "true") in ["true", True]

        if request.user.is_authenticated or not use_sign_in:
            LOGGER.info("User authenticated, %s executing normally.", str(view_handler))
            return view_handler(request, *args, **kwargs)
        else:
            LOGGER.error("User not authenticated. Aborting request!")
            return HttpResponse(
                "Could not process request, user is not Authenticated", status=401
            )

            # return HttpResponseRedirect("/")

    return wrapper

