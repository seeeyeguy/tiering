import os

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class TestFetch(APITestCase):
    """ Test the Validate Override Password endpoint """

    VALIDATE_OVERRIDE = reverse("validate_override")

    def test_correct_password(self):
        """ Test using the correct override password
            (obtained the same way the endpoint obtains
            the password) """

        password = os.getenv("TIERING_OVERRIDE_PASSWORD")

        resp = self.client.post(
            self.VALIDATE_OVERRIDE, {"password": password}, format="json"
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_incorrect_password(self):
        """ Test using a password that is definitely incorrect """

        password = os.getenv("TIERING_OVERRIDE_PASSWORD")

        if password:
            not_password = password[::-1]

            # In case we ever decide to use a palindrome password like tacocat
            if password == not_password:
                not_password += "1"

            resp = self.client.post(
                self.VALIDATE_OVERRIDE, {"password": not_password}, format="json"
            )

            self.assertEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)
