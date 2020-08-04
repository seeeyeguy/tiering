import logging
from mozilla_django_oidc.auth import OIDCAuthenticationBackend

LOGGER = logging.getLogger(__name__)


class DSAOIDCAuthenticationBackend(OIDCAuthenticationBackend):
    def create_user(self, claims):
        user = super(DSAOIDCAuthenticationBackend, self).create_user(claims)

        return user

    def verify_claims(self, claims):
        verified = super(DSAOIDCAuthenticationBackend, self).verify_claims(claims)

        return True
