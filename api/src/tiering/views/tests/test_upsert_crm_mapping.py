import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from tiering.utils.crm_exceptions import CRMMappingUpsertError

class TestUpsertCRMMapping(APITestCase):
    """ Test for upserting a CRM Mapping """
    url = reverse("upsert_crm_mapping")

    upsert_params = dict(
        mapping_id=None,
        crm_field="TEST1",
        crm_value="TEST1",
        tiering_ui_value="TEST1",
        delete_mapping=False
    )

    def test_create_new_mapping(self):
        """ Success Case: Create a new CRM Mapping """

        resp = self.client.post(self.url, self.upsert_params, format="json")
        data = resp.json()
        self.assertEqual(data["crm_field"], self.upsert_params["crm_field"])
        self.assertEqual(data["crm_value"], self.upsert_params["crm_value"])
        self.assertEqual(
            data["tiering_ui_value"],
            self.upsert_params["tiering_ui_value"]
        )
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_update_existing_mapping(self):
        """ Success Case: Update an existing CRM Mapping """

        params = dict(self.upsert_params)
        params["mapping_id"] = 1
        params["crm_field"] = "TEST2"
        params["crm_value"] = "TEST2"
        params["tiering_ui_value"] = "TEST2"

        resp = self.client.post(self.url, params, format="json")
        data = resp.json()
        self.assertEqual(data["crm_field"], params["crm_field"])
        self.assertEqual(data["crm_value"], params["crm_value"])
        self.assertEqual(data["tiering_ui_value"], params["tiering_ui_value"])
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_delete_existing_mapping(self):
        """ Success Case: Delete an existing CRM Mapping """

        params = dict(self.upsert_params)
        params["mapping_id"] = 1
        params["delete_mapping"] = True

        resp = self.client.post(self.url, params, format="json")
        data = resp.json()
        self.assertEqual(data["id"], params["delete_mapping"])
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_upsert_mapping_empty_params(self):
        """ Fail Case: Attempt to create/update a CRM Mapping with an empty string """

        params = dict(self.upsert_params)
        params["crm_field"] = ""
        params["crm_value"] = ""
        params["tiering_ui_value"] = ""
        with pytest.raises(CRMMappingUpsertError):
            self.client.post(self.url, params, format="json")
