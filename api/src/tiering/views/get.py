import logging
import os
from datetime import date

from django.views.decorators.csrf import csrf_exempt
import pandas as pd

from tiering.models.IngestLog import IngestLog
from dsa_auth.decorators import (
    tiering_admins_only,
    use_authentication,
)
from score_calculator.views.export import create_file_download_http_response
from tiering.utils.connection_utils import (
    get_connections_status,
    PMEO_CONN,
    CRM_CONN,
    GCSDWH_CONN,
    OK_STATUS,
)
from tiering.utils.crm_utils import get_crm_mappings
from tiering.utils.excel_utils import autofit_columns
from tiering.utils.pmo_exception import PMOException
from tiering.utils.view_decorators import json_view

LOGGER = logging.getLogger(__name__)


@csrf_exempt
@json_view(methods=["GET"])
def get_mode(request):
    """ Return MODE env var """
    LOGGER.info("Supplying frontend with MODE variable (%s)", str(os.getenv("MODE")))
    # pylint: disable=invalid-envvar-default
    return {"mode": os.getenv("MODE"), "sign_in": os.getenv("USE_SIGN_IN", False)}


@csrf_exempt
@json_view(methods=["GET"])
def get_conn_status(request):
    """ Returns random boolean for testing """

    def convert_status(status):
        """ Outputs 'Connected' or 'Disconnected' """
        return "Connected" if (status == OK_STATUS) else "Disconnected"

    conn_status = {}

    # Get connection status/error results. Map to indicator values.
    connections = get_connections_status()
    conn_map = {"crm": CRM_CONN, "pmeomd": PMEO_CONN, "gcsdwh": GCSDWH_CONN}

    try:

        # For each connection, get the status and error as attrib/value pairs.
        # Example: conn_status = {
        #   "crmIndicator": "Connected", "crmError": "", ...
        # }
        for indicator, conn in conn_map.items():

            # Connected/Disconnected indicator
            ind_attrib = f"{indicator}Indicator"
            conn_status[ind_attrib] = convert_status(connections[conn]["status"])

            # Connectivity error message
            err_attrib = f"{indicator}Error"
            conn_status[err_attrib] = connections[conn]["error"]

    except (KeyError, Exception) as e:

        LOGGER.exception("Connection Status Construction Failed: %s", str(e))
        raise PMOException("Connection Status Construction Failed: %s" % str(e), 500)

    return conn_status


@csrf_exempt
@json_view(methods=["GET"])
def get_pim_ingest_stats(request):
    """ Returns PIM Ingest statistics for the last ingest date """

    LOGGER.info("Supplying PIM Ingest stats")

    ingest_stats = {"ingest_date": None, "num_ingested": None, "num_days": None}

    try:

        # Query the IngestLog table to get the latest entry
        # where projects were ingested from PIM.
        query = IngestLog.objects.filter(ingested_row_count__gt=0)

        if not query.exists():
            raise IngestLog.DoesNotExist()

        # Get the latest ingest entry
        latest_ingest_entry = query.order_by("date_job_run").last()

        # Get the ingest date
        ingest_date = latest_ingest_entry.date_job_run

        ingest_stats["ingest_date"] = ingest_date

        # Get todays date
        today = date.today()

        # Calculate the number of days since the last ingest date
        # and today
        num_days_since_last_ingest = (today - ingest_date).days

        ingest_stats["num_days"] = num_days_since_last_ingest

        # Get the number of projects ingested on the latest ingest entry
        ingest_stats["num_ingested"] = latest_ingest_entry.ingested_row_count

    except (IngestLog.DoesNotExist, Exception):
        LOGGER.error("No valid entry found on IngestLog table")

    return ingest_stats
@use_authentication
@tiering_admins_only
def get_crm_mapping_export(request):
    """ Generate download of CRMTieringMapping table. """

    LOGGER.info("Getting CRM Mappings export")  # TODO: Remove

    ret = get_crm_mappings()
    LOGGER.info(ret)  # TODO: Remove

    crm_mappings = ret["crm_mappings"]
    crm_mappings_df = pd.DataFrame(crm_mappings)[
        ["crm_field", "crm_value", "tiering_ui_value"]
    ].rename(
        {
            "crm_field": "CRM Field",
            "crm_value": "CRM Value",
            "tiering_ui_value": "Tiering UI Value"
        },
        axis=1,
    )

    crm_fields = crm_mappings_df["CRM Field"].unique()

    TMP_FILE_NAME = "/tmp/crm_tiering_mapping.xlsx"

    # pylint: disable=abstract-class-instantiated
    writer = pd.ExcelWriter(
        TMP_FILE_NAME,
        engine="xlsxwriter",
        options={"remove_timezone": True, "nan_inf_to_errors": True},
    )

    for field in crm_fields:
        field_df = crm_mappings_df[["CRM Value", "Tiering UI Value"]].loc[crm_mappings_df["CRM Field"] == field]
        field_df.to_excel(writer, sheet_name=field, index=False, na_rep="")

        workbook = writer.book
        worksheet = writer.sheets[field]
        worksheet = autofit_columns(field_df, worksheet, workbook)

    writer.save()

    return create_file_download_http_response(TMP_FILE_NAME)
