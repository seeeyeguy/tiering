import logging

from django.http import HttpResponseRedirect
from django.views.decorators.csrf import csrf_exempt

from tiering.settings import HOST_NAME, PORT_WEB, PORT_API, USE_HTTPS

LOGGER = logging.getLogger(__name__)


@csrf_exempt
def redirect_to_site(request):
    """ Redirect back to Node JS front-end """
    LOGGER.info("Redirecting user to Node JS front-end")

    TRANSFER_PROTOCOL = "http" if not USE_HTTPS else "https"

    return HttpResponseRedirect(f"{TRANSFER_PROTOCOL}://{HOST_NAME}:{PORT_WEB}/score-calculator")
