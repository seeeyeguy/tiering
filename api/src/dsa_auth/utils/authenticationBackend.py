import logging
from mozilla_django_oidc.auth import OIDCAuthenticationBackend

LOGGER = logging.getLogger(__name__)


class DSAOIDCAuthenticationBackend(OIDCAuthenticationBackend):
    def create_user(self, claims):
        user = super(DSAOIDCAuthenticationBackend, self).create_user(claims)

        LOGGER.info("Creating user for [%s]!", str(user))
        LOGGER.info("User claims follow:")
        LOGGER.info(claims)

        # Get first and last name
        email = claims["email"]

        # email takes the form First.Last@L3Harris.com
        name = email.split("@")[0]

        user.first_name = name.split(".")[0]
        user.last_name = name.split(".")[-1]

        # Store user's Segment & Job title
        # user.job_title = claims["title"]
        # user.segment = claims["segment"]

        # Save additional content
        user.save()

        return user

    def verify_claims(self, claims):
        verified = super(DSAOIDCAuthenticationBackend, self).verify_claims(claims)

        return True
