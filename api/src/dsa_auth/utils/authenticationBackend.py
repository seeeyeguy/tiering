import logging
from mozilla_django_oidc.auth import OIDCAuthenticationBackend

LOGGER = logging.getLogger(__name__)


class DSAOIDCAuthenticationBackend(OIDCAuthenticationBackend):
    def create_user(self, claims):
        user = super(DSAOIDCAuthenticationBackend, self).create_user(claims)
        LOGGER.info("\n\n--- CLAIMS ---")
        LOGGER.info(claims)
        LOGGER.info("\n--- CLAIMS ---\n\n")

        # user.first_name = claims.get('given_name', '')
        # user.last_name = claims.get('family_name', '')
        # user.save()

        return user

    def verify_claims(self, claims):
        verified = super(DSAOIDCAuthenticationBackend, self).verify_claims(claims)

        LOGGER.info("\n\n--- CLAIMS ---")
        LOGGER.info(claims)
        LOGGER.info("\n--- CLAIMS ---\n\n")

        return True
