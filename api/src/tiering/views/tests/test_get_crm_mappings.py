from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class TestGetCRMMappings(APITestCase):
    """ Test for getting all CRM Mappings """

    fixtures = ["tiering/views/tests/fixtures/crmmappings.json"]
    url = reverse("get_crm_mappings")

    def test_get_crm_mappings(self):
        """ Success Case: Get dictionary of all CRM Mappings """

        resp = self.client.get(self.url, format="json")
        data = resp.json()
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertTrue(len(data) > 0)

        for instance in data:
            self.assertIsInstance(instance, dict)
