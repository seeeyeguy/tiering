from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class TestGetEtrPaMappings(APITestCase):
    """ Test for getting all ETR PA Mappings """

    fixtures = [
        "tiering/views/tests/fixtures/etrpamappings.json",
        "tiering/views/tests/fixtures/enterprisetieringdata.json",
    ]
    url = reverse("get_etr_pa_mappings")

    def test_get_etr_pa_mappings(self):
        """ Success Case: Get dictionary of all ETR PA Mappings """

        resp = self.client.get(self.url, format="json")
        data = resp.json()
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertTrue(len(data) > 0)

        for instance in data:
            self.assertIsInstance(instance, dict)
