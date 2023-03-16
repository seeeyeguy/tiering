from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class TestUpsertEtrPaMapping(APITestCase):
    """ Test for upserting an ETR PA Mapping """

    fixtures = ["tiering/views/tests/fixtures/enterprisetieringdata.json"]
    url = reverse("upsert_etr_pa_mapping")

    upsert_params = dict(
        mapping_id=None,
        etr_number="ER10001",
        pa_number="PA1",
        program_name="TEST1",
        program_in_tiering=False,
        delete_mapping=False,
        old_pa_number="",
    )

    def test_create_new_etr_pa_mapping(self):
        """ Success Case: Create a new ETR PA Mapping """

        resp = self.client.post(self.url, self.upsert_params, format="json")
        data = resp.json()
        self.assertEqual(data["etr_number"], self.upsert_params["etr_number"])
        self.assertEqual(data["pa_number"], self.upsert_params["pa_number"])
        self.assertEqual(data["program_name"], self.upsert_params["program_name"])
        self.assertEqual(
            data["program_in_tiering"], self.upsert_params["program_in_tiering"]
        )
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_update_existing_etr_pa_mapping(self):
        """ Success Case: Update an existing ETR PA Mapping """

        params = dict(self.upsert_params)
        params["mapping_id"] = 1
        params["etr_number"] = "ER10002"
        params["pa_number"] = "PA2"
        params["program_name"] = "TEST2"

        resp = self.client.post(self.url, params, format="json")
        data = resp.json()
        self.assertEqual(data["etr_number"], params["etr_number"])
        self.assertEqual(data["pa_number"], params["pa_number"])
        self.assertEqual(data["program_name"], params["program_name"])
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_delete_existing_etr_pa_mapping(self):
        """ Success Case: Delete an existing CRM Mapping """

        params = dict(self.upsert_params)
        params["mapping_id"] = 1
        params["delete_mapping"] = True

        resp = self.client.post(self.url, params, format="json")
        data = resp.json()
        self.assertEqual(data["id"], params["delete_mapping"])
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_upsert_etr_pa_mapping_empty_params(self):
        """ Fail Case: Attempt to create/update a CRM Mapping with an empty string """

        params = dict(self.upsert_params)
        params["etr_number"] = ""
        params["pa_number"] = ""
        params["program_name"] = ""
        resp = self.client.post(self.url, params, format="json")
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
