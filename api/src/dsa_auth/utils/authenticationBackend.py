import json
import logging
from mozilla_django_oidc.auth import OIDCAuthenticationBackend

from dsa_auth.models import AdditionalUserInfo

LOGGER = logging.getLogger(__name__)


class DSAOIDCAuthenticationBackend(OIDCAuthenticationBackend):
    def create_user(self, claims):
        """ Create user object & populate Additional Claims object """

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

        claims["memberof"] = str(claims["memberof"]).replace(",OU=HARRIS,dc=sso,dc=l3harris,dc=com", "").replace(",DC=cs,DC=myharris,DC=net", "")

        # Store user's Segment & Job title
        # user.job_title = claims["title"]
        # user.segment = claims["segment"]
        additional_info = AdditionalUserInfo(
            user=user,
            job_title=claims["title"],
            segment=claims["segment"],
            member_of=claims["memberof"],
        )

        # Save user data
        user.save()
        additional_info.save()

        return user

    def update_user(self, user, claims):
        """ Update Additional Claims object if claims have changed """

        LOGGER.info("Updating user [%s]!", str(user))
        LOGGER.info("User claims follow:")
        LOGGER.info(claims)


        try:
            additional_info = AdditionalUserInfo.objects.get(user=user)
        except AdditionalUserInfo.DoesNotExist:
            # This case is mainly likely for users who were first created
            # prior to AdditionalUserInfo being defined. 

            # Normalize to not having domains
            claims["memberof"] = str(claims["memberof"]).replace(",OU=HARRIS,dc=sso,dc=l3harris,dc=com", "").replace(",DC=cs,DC=myharris,DC=net", "")

            additional_info = AdditionalUserInfo(
                user=user,
                job_title=claims["title"],
                segment=claims["segment"],
                member_of=claims["memberof"],
            )

            additional_info.save()

            # We just created the AdditionalInfo, so no need to 
            # check if it's changed again.
            
            return user


        new_member_of = json.dumps(claims["memberof"])

        updated = False

        if additional_info.member_of != new_member_of:
            additional_info.member_of = new_member_of
            updated = True

        if additional_info.job_title != claims["title"]:
            additional_info.job_title = claims["title"]
            updated = True

        if additional_info.segment != claims["segment"]:
            additional_info.segment = claims["segment"]
            updated = True

        if updated:
            additional_info.save()

        return user

    def verify_claims(self, claims):
        """ This function has not been edited. Just call the parent's verify_claims function """

        verified = super(DSAOIDCAuthenticationBackend, self).verify_claims(claims)

        return True
