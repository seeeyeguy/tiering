import logging

from django.http import HttpResponseRedirect
from django.views.decorators.csrf import csrf_exempt

from tiering.settings import HOSTNAME, PORT_WEB, PORT_API

LOGGER = logging.getLogger(__name__)


@csrf_exempt
def redirect_to_site(request):
    """ Redirect back to Node JS front-end """
    LOGGER.info("Redirecting user to Node JS front-end")
    return HttpResponseRedirect(f"https://{HOSTNAME}:{PORT_WEB}/score-calculator")
