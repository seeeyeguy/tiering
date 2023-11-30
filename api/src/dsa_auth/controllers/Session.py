import logging

from django.contrib.auth.models import User
from django.contrib.sessions import models
from django.utils import timezone

LOGGER = logging.getLogger(__name__)


class Session:
    """
    Class for managing and fetching users' sessions
    """

    @staticmethod
    def fetch_user_session_timeout(user: User):
        """
        Fetch a session timeout timestamp
        """

        def prune_session_data(sessions: list):
            """ Remove stale sessions from db and return only valid sessions """

            valid_user_sessions = []
            for session in sessions:
                # Get only valid sessions.
                if (
                    session.get("oidc_id_token_expiration")
                    >= timezone.now().timestamp()
                ):
                    valid_user_sessions.append(session)

            return valid_user_sessions

        try:
            LOGGER.info("Querying sessions for User(id=%s)", user.id)

            # Fetch all valid sessions, reverse ordered by expire date.
            sessions = [
                session.get_decoded()
                for session in models.Session.objects.filter(
                    expire_date__gte=timezone.now()
                ).order_by("-expire_date")
            ]

            # Filter only the sessions that belong to the user.
            user_sessions = [
                session
                for session in sessions
                if session.get("_auth_user_id", None) == str(user.id)
            ]

            user_sessions = prune_session_data(user_sessions)

            # Return the most recent session timeout.
            timeout = user_sessions[0]["oidc_id_token_expiration"]

            return timeout
        except (KeyError, IndexError):
            LOGGER.info("User(id=%s) session has expired!", user.id)
            return 0

    @staticmethod
    def user_has_active_session(user: User):
        """
        Given a user, check if they have an active session.
        """
        # Query all non-expired sessions
        sessions = models.Session.objects.filter(expire_date__gte=timezone.now())
        uid_list = []

        # Build a list of user ids from that query
        for session in sessions:
            data = session.get_decoded()
            uid_list.append(data.get("_auth_user_id", None))

        # uid_list is a list of strings; it is safer to cast a number to a string
        # rather than vice-versa, and user.id values are unique regardless
        return str(user.id) in uid_list
