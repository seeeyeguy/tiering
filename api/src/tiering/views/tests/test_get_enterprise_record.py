from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class TestGetEnterpriseRecord(APITestCase):
    """ Test the get ETR record endpoint """

    fixtures = ["tiering/views/tests/fixtures/enterprisetieringdata.json"]

    GET_ENTERPRISE_RECORD = reverse("get_enterprise_record")

    def test_get_enterprise_record(self):
        """ Success Case: fetch a program using etr_name and etr_number fields. """

        resp = self.client.post(
            self.GET_ENTERPRISE_RECORD,
            {"etr_name": "Test record 1", "etr_number": "ER10001"},
            format="json",
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = resp.json()
        self.assertEqual(data["etr_name"], "Test record 1")

    def test_get_enterprise_record_instance(self):
        """ Success Case: fetch an ETR record using etr_id field. """

        resp = self.client.post(
            self.GET_ENTERPRISE_RECORD, {"etr_id": 1}, format="json"
        )

        self.assertEqual(resp.status_code, status.HTTP_200_OK)

        data = resp.json()

        if "etr_id" in data:
            del data["etr_id"]

        self.assertEqual(data["etr_name"], "Test record 1")
