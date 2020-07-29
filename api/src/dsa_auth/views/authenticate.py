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
from tiering.settings import HOSTNAME, PORT_WEB, PORT_API


LOGGER = logging.getLogger(__name__)


@csrf_exempt
@json_view(methods=["GET"])
def get_api_host(request):
    """ Return the API server's full hostname and port """
    return {"host": f"http://{HOSTNAME}:{PORT_API}"}


@csrf_exempt
@json_view(methods=["GET"])
def get_is_authenticated(request):
    """ Determine if user is authenticated, if yes return username """

    try:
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
