import logging
import json
from functools import cmp_to_key

from django.contrib.auth import logout
from django.contrib.auth.models import User
from django.forms.models import model_to_dict
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from reversion.models import Version

from tiering.utils.view_decorators import json_view
from tiering.settings import HOST_NAME, PORT_WEB, PORT_API, USE_SIGN_IN, MODE


LOGGER = logging.getLogger(__name__)


@csrf_exempt
@json_view(methods=["GET"])
def get_api_host(request):
    """ Return the API server's full HOST_NAME and port """
    return {"host": f"https://{HOST_NAME}:{PORT_WEB}"}


@csrf_exempt
@json_view(methods=["GET"])
def get_is_authenticated(request):
    """ Determine if user is authenticated, if yes return username """

    try:
        if MODE == "dev" and not USE_SIGN_IN:
            # Dev mode, sign in disabled
            return {"is_authenticated": True, "username": "Developer"}

        if request.user.is_authenticated:
            user = User.objects.get(id=request.user.id)

            return {"is_authenticated": True, "username": user.username}
    except AttributeError:
        LOGGER.warning("No user logged in!")

    return {"is_authenticated": False, "username": None}


@csrf_exempt
@json_view(methods=["GET"])
def logout_user(request):
    """ Sign out the current user """

    logout(request)

    return {"is_authenticated": False, "username": None}
