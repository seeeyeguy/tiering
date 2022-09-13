""" Generic view decorators for view routes """
import logging
import json
from typing import Type
from functools import wraps
from django import http
from django.http import JsonResponse, HttpResponse
from tiering.settings import DEBUG
from tiering.utils.bad_request_exception import BadRequestException
from tiering.utils.pmo_exception import PMOException
from rest_framework.serializers import Serializer

LOGGER = logging.getLogger(__name__)


def json_view(methods=None):
    """ Decorator for wrapping JsonResponse routes in a convenience features:

            * Wrapping view function in JsonResponse
            * Restricting to desired HTTP methods
            * Error handling with logging
    """

    methods = methods or ["GET"]

    def decorator(view_handler):
        @wraps(view_handler)
        def wrapper(request, *args, **kwargs):
            # Validate request method
            if request.method not in methods:
                return HttpResponse("Method not allowed", status=405)

            # Try to use the view handler
            try:
                data = view_handler(request, *args, **kwargs)
                return JsonResponse(data, safe=False, status=200)
            except BadRequestException as ex:
                return HttpResponse(ex.message, status=ex.status)
            except PMOException as ex:
                LOGGER.exception(ex)
                return HttpResponse(ex.message, status=ex.status)
            except Exception as ex:  # pylint: disable=broad-except
                # Return the exception message if in debug mode
                if DEBUG:
                    message = str(ex)
                else:
                    message = "Internal Server Error"

                LOGGER.exception("Encountered generic exception, see details below")

                return HttpResponse(message, status=500)

        return wrapper

    return decorator


def with_serializer(serializer_class: Type[Serializer]):
    """ Coerce the HTTP POST body or GET params into a form specified
    via `serializer_class`. The body becomes available as the second
    parameter to the view function as an OrderedDict containing keys
    from the serializer. This decorator should appear last in the
    decorator chain. """

    def decorator(view_handler):
        @wraps(view_handler)
        def wrapper(request, *args, **kwargs):

            # Parse the body. If request.body is empty, e.g. b'', instead provide an
            # empty dict for json.loads to parse.
            body = json.loads(request.body or b"{}")
            # Parse the params, if GET request
            if request.method == "GET":
                body = request.GET
            req = serializer_class(data=body)

            # Verify the parameters
            if not req.is_valid():
                LOGGER.debug("Invalid request: %s", str(req.errors))
                return http.JsonResponse(req.errors, status=400)
            return view_handler(request, req.validated_data, *args, **kwargs)

        return wrapper

    return decorator
