import json
import logging
from mozilla_django_oidc.auth import OIDCAuthenticationBackend

from dsa_auth.models import AdditionalUserInfo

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
        additional_info = AdditionalUserInfo(
            user=user,
            job_title=claims["title"],
            segment=claims["segment"],
            member_of=json.dumps(claims["memberof"])
        )

        # Save user data
        user.save()
        additional_info.save()

        return user

    def verify_claims(self, claims):
        verified = super(DSAOIDCAuthenticationBackend, self).verify_claims(claims)

        return True
