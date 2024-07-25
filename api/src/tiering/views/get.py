from datetime import date, datetime, timedelta
import json
import logging
import os
import pandas as pd

from django.forms.models import model_to_dict
from django.http import HttpResponse, HttpRequest, JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
import django_rq
from django_rq import job as job_decorator
from reversion.models import Version

from dsa_auth.decorators import (
    tiering_users_only,
    tiering_admins_only,
    use_authentication,
)
from score_calculator.utils.notification import send_email
from score_calculator.views.export import create_file_download_http_response
from score_calculator.models.ProjectTable import ProjectTable
from tiering.controllers.pmeo_metadata import (
    calculate_contract_value_for_enterprise_record,
)
from tiering.models.CRMTieringMapping import CRMTieringMapping
from tiering.models.EmailSettings import EmailSettings
from tiering.models.EnterpriseTiering import EnterpriseTiering
from tiering.models.EnterprisePAMapping import EnterprisePAMapping
from tiering.models.IngestLog import IngestLog
from tiering.models.OrgDataDropdownOptions import OrgDataDropdownOptions
from tiering.models.PIMIngestFilters import PIMIngestFilters
from tiering.models.PMEOMDTieringMapping import PMEOMDTieringMapping
from tiering.models.UsePIMIngestFilters import UsePIMIngestFilters
from tiering.utils.connection_utils import (
    get_connections_status,
    PMEO_CONN,
    CRM_CONN,
    OK_STATUS,
)
from tiering.utils.crm_utils import (
    get_crm_mappings_for_export,
    get_crm_records_in_range,
    get_crm_division,
)
from tiering.utils.excel_utils import autofit_columns
from tiering.utils.pmo_exception import PMOException
from tiering.utils.view_decorators import json_view

LOGGER = logging.getLogger(__name__)

NUM_MIN_DELAY = 1
GET_UNMAPPED_DIVISIONS_JOB_NAME = "get_unmapped_divisions"
TMP_DIR = "/tmp/"


@csrf_exempt
@json_view(methods=["GET"])
def get_mode(request):
    """Return MODE env var"""
    LOGGER.info("Supplying frontend with MODE variable (%s)", str(os.getenv("MODE")))
    # pylint: disable=invalid-envvar-default
    return {"mode": os.getenv("MODE"), "sign_in": os.getenv("USE_SIGN_IN", False)}


@csrf_exempt
@json_view(methods=["GET"])
def get_conn_status(request):
    """Returns random boolean for testing"""

    def convert_status(status):
        """Outputs 'Connected' or 'Disconnected'"""
        return "Connected" if (status == OK_STATUS) else "Disconnected"

    conn_status = {}

    # Get connection status/error results. Map to indicator values.
    connections = get_connections_status()
    conn_map = {"crm": CRM_CONN, "pmeomd": PMEO_CONN}

    try:
        # For each connection, get the status and error as attrib/value pairs.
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
    """Returns PIM Ingest statistics for the last ingest date"""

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


@csrf_exempt
@use_authentication
@tiering_admins_only
def get_pim_filters(request):
    """
    Get JSON representation of PIMIngestFilters table contents.

    Accepts: N/A

    Returns:
        * dict(data: list(PIMIngestFilters dict))
    """

    ret = []

    # Get all email settings from the database
    pim_filters = PIMIngestFilters.objects.order_by("pim_filter").all()

    # Convert django model to dictionary
    for pim_filter in pim_filters:
        filters_dict = model_to_dict(pim_filter)
        ret.append(filters_dict)

    return JsonResponse(data=ret, safe=False)


@csrf_exempt
@use_authentication
@tiering_admins_only
def get_use_pim_filters(request):
    """
    Get JSON representation of UsePIMIngestFilters table contents.

    Accepts: N/A

    Returns:
        * dict(data: list(UsePIMIngestFilters dict))
    """

    ret = []

    # Get all email settings from the database
    use_pim_filters = UsePIMIngestFilters.objects.all()

    # Convert django model to dictionary
    for use_pim_filter in use_pim_filters:
        use_filters_dict = model_to_dict(use_pim_filter)
        ret.append(use_filters_dict)

    LOGGER.info("ret: %s", ret)
    return JsonResponse(data=ret, safe=False)


@csrf_exempt
@use_authentication
@tiering_admins_only
def get_crm_mappings(request):
    """
    Get JSON representation of CRMTieringMapping table contents.

    Accepts: N/A

    Returns:
        * dict(data: list(CRMTieringMapping dict))
    """

    ret = []

    # Get all CRM Mappings from the database
    crm_mappings = CRMTieringMapping.objects.order_by("crm_value").all()
    LOGGER.info("CRM Mappings len: %s", len(crm_mappings))

    # Convert django model to dictionary
    for cmapping in crm_mappings:
        cmapping_dict = model_to_dict(cmapping)
        ret.append(cmapping_dict)

    return JsonResponse(data=ret, safe=False)


@csrf_exempt
@use_authentication
@tiering_admins_only
def get_crm_mapping_export(request):
    """Generate download of CRMTieringMapping table."""

    ret = get_crm_mappings_for_export()

    crm_mappings = ret["crm_mappings"]
    crm_mappings_df = pd.DataFrame(crm_mappings)[
        ["crm_field", "crm_value", "tiering_ui_value"]
    ].rename(
        {
            "crm_field": "CRM Field",
            "crm_value": "CRM Value",
            "tiering_ui_value": "Tiering UI Value",
        },
        axis=1,
    )

    crm_fields = crm_mappings_df["CRM Field"].unique()

    TMP_FILE_NAME = "/tmp/crm_tiering_mapping.xlsx"

    # pylint: disable=abstract-class-instantiated
    writer = pd.ExcelWriter(
        TMP_FILE_NAME,
        engine="xlsxwriter",
        engine_kwargs={"options": {"remove_timezone": True, "nan_inf_to_errors": True}},
    )

    for field in crm_fields:
        field_df = crm_mappings_df[["CRM Value", "Tiering UI Value"]].loc[
            crm_mappings_df["CRM Field"] == field
        ]
        field_df.to_excel(writer, sheet_name=field, index=False, na_rep="")

        workbook = writer.book
        worksheet = writer.sheets[field]
        worksheet = autofit_columns(field_df, worksheet, workbook)

    writer.close()

    return create_file_download_http_response(TMP_FILE_NAME)


@job_decorator("default")
def get_unmapped_crm_divisions_wrapper(user_email, start_formatted, end_formatted):
    """
    Looks at each CRM record within date range and finds any CRM divisions that are
    not mapped. Sends an email to user if unmapped divisions have been discovered.

    timeout arg allows this function to run for a longer time before timing out.
    This is done because filtering through CRM records takes a long time, especially
    when filtering through months of data.

    Parameters:
    * user_email: User email to notify of unmapped divisions
    * start_formatted: Date to begin searching for CRM records
    * end_formatted: Date to end searching for CRM records
    """

    # Will store CRM divisions that are not mapped
    unmapped_divisions = {"divisions": []}

    # Will store crm records within date range
    crm_records = get_crm_records_in_range(start_formatted, end_formatted)

    for crm_record in crm_records:
        mapped_division = get_crm_division(crm_record.business_area)

        if crm_record.business_area:
            # Check unmapped divisions
            division = crm_record.business_area
            if not mapped_division and (
                division not in unmapped_divisions["divisions"]
            ):
                unmapped_divisions["divisions"].append(division)

    try:
        # If there are unmapped CRM divisions, then send an email to the user
        email_info = f"\nUnmapped Divisions from {start_formatted} to {end_formatted}\n"
        if unmapped_divisions:
            LOGGER.info("Unmapped CRM Divisions: %s", unmapped_divisions)

            # Construct the message details to notify of unmapped divisions
            divisions = unmapped_divisions["divisions"]
            email_info = f"{email_info}Division(s): {divisions}"

        else:
            email_info = f"{email_info}No unmapped Divisions in date range."

        send_email(
            project=None,
            use_case="unmapped_crm_values",
            TO=user_email,
            message_details=email_info,
            force_send_email=False,
            files=None,
        )

    except (IndexError, TypeError, Exception) as exc:
        LOGGER.error(
            """
            The following error: %s, ocurred when trying to send notification
            email to dev engineers and stakeholder(s).
            """,
            exc,
        )


@csrf_exempt
@use_authentication
@tiering_admins_only
def get_unmapped_crm_divisions(request):
    """
    Schedules job for detecting unmapped CRM divisions

    Parameters from request:
    * start_date: Date to begin searching for CRM records
    * end_date: Date to end searching for CRM records
    * email_list: List of emails to notify of unmapped divisions
    """

    use_email = getattr(request, "user") and (str(request.user) != "AnonymousUser")
    user_email = [str(request.user)] if use_email else []

    data = json.load(request)

    start_date = data["start_date"]
    end_date = data["end_date"]

    # Format dates so they can be used to get CRM records
    # e.g. 2022-04-19T15:03:23.948Z -> 2022-04-19
    start_formatted = start_date[: start_date.index("T")]
    end_formatted = end_date[: end_date.index("T")]

    if start_formatted > end_formatted:
        LOGGER.error("Start date is after end date.")
        return HttpResponse(status=400)

    LOGGER.info("Date range for ingest: %s to %s", start_formatted, end_formatted)

    try:
        scheduler = django_rq.get_scheduler("default")
        scheduled_time = datetime.now() + timedelta(minutes=NUM_MIN_DELAY)

        # Ensure only one of these jobs is running.
        # Delete older jobs.
        jobs = scheduler.get_jobs()
        for job in jobs:
            if (
                "job_name" in job.meta
                and job.meta["job_name"] == GET_UNMAPPED_DIVISIONS_JOB_NAME
            ):
                job.delete()

        # Schedule new job for getting unmapped CRM divisions
        scheduler.schedule(
            scheduled_time,
            get_unmapped_crm_divisions_wrapper,
            args=(user_email, start_formatted, end_formatted),
            meta={"job_name": GET_UNMAPPED_DIVISIONS_JOB_NAME},
            timeout=7200,
        )

        return HttpResponse(status=200)

    except Exception as err:
        LOGGER.error("Error in getting unmapped CRM divisions:\n%s", err)
        return HttpResponse(status=502)


@csrf_exempt
@use_authentication
@tiering_admins_only
def get_pmeo_mappings(request):
    """
    Get JSON representation of PMEOMDTieringMapping table contents.

    Accepts: N/A

    Returns:
        * dict(data: list(PMEOMDTieringMapping dict))
    """

    ret = []

    # Get all PMEO Mappings from the database
    pmeo_mappings = PMEOMDTieringMapping.objects.order_by("pmeo_value").all()

    # Convert django model to dictionary
    for pmeo_mapping in pmeo_mappings:
        pmeo_mapping_dict = model_to_dict(pmeo_mapping)
        ret.append(pmeo_mapping_dict)

    return JsonResponse(data=ret, safe=False)


@csrf_exempt
def get_org_data(request):
    """
    Get JSON representation of OrgDataDropdownOptions table contents.

    Accepts: N/A

    Returns:
        * dict(data: list(OrgDataDropdownOptions dict))
    """

    ret = []

    # Get all PMEO Mappings from the database
    org_data = OrgDataDropdownOptions.objects.order_by("sector").all()

    # Convert django model to dictionary
    for sector_division_pair in org_data:
        org_data_dict = model_to_dict(sector_division_pair)
        ret.append(org_data_dict)

    return JsonResponse(data=ret, safe=False)


@csrf_exempt
@use_authentication
@tiering_admins_only
def get_email_settings(request):
    """
    Get JSON representation of EmailSettings table contents.

    Accepts: N/A

    Returns:
        * dict(data: list(EmailSettings dict))
    """

    ret = []

    # Get all email settings from the database
    email_settings = EmailSettings.objects.order_by("email_type").all()

    # Convert django model to dictionary
    for setting in email_settings:
        settings_dict = model_to_dict(setting)
        ret.append(settings_dict)

    LOGGER.info("ret: %s", ret)
    return JsonResponse(data=ret, safe=False)


@csrf_exempt
@use_authentication
@tiering_users_only
def get_enterprise_record(request):
    """
    Get a single enterprise record, either by etr_id (latest version)
    by version_id (specified version), or by etr_number and etr_name.

    Accepts: N/A

    Returns:
        * dict(data: list(EnterpriseTiering dict))
    """

    data = json.load(request)
    LOGGER.info("Request data: %s", str(data))

    try:
        # Load a specific version of an enterprise record
        if "version_id" in data:
            LOGGER.info("Load record version: %d", data["version_id"])
            version = Version.objects.get(id=data["version_id"])

            ret = version.field_dict
            ret["version_id"] = version.id

            return JsonResponse(data=ret)

        # Methods that involve reading from the EnterpriseTiering model.
        record = None

        # Load the latest version of an enterprise record
        if "etr_id" in data:
            # Obtains ID from the most recent change
            etr_id = data["etr_id"]
            LOGGER.info("Load record: %s", etr_id)

            record = EnterpriseTiering.objects.get(id=etr_id)

        cond_etr_number = "etr_number" in data
        cond_etr_name = "etr_name" in data

        # Load Enterprise Record based on ETR Number and ETR Name.
        if cond_etr_number and cond_etr_name and data["etr_number"]:
            filtered = EnterpriseTiering.objects.filter(
                etr_number=data["etr_number"], etr_name=data["etr_name"]
            )
            if not filtered.exists():
                return HttpResponse(
                    "No records have that PA/Name combination", status=400
                )

            record = filtered.first()

        if record:
            ret = model_to_dict(record)

            # Add datetime data ommitted by Django's model_to_dict
            ret["etr_last_edited_at"] = record.etr_last_edited_at
            ret["etr_id"] = record.id

            return JsonResponse(data=ret)

        return HttpResponse("No Enterprise record found", status=400)

    except EnterpriseTiering.DoesNotExist:
        return HttpResponse("Enterprise record does not exist", status=400)


@csrf_exempt
@use_authentication
@tiering_users_only
def search_enterprise_records(request):
    """
    Searches for enterprise records that match given input using AND filter
    behavior. Assumes desired search type is String Contains.
    """

    data = json.load(request)
    query = data["query"]
    only_show_active = data["only_show_active"]
    LOGGER.info("Search enterprise records, query: %s", str(query))
    # Start with everything
    records = EnterpriseTiering.objects.order_by("-etr_last_edited_at")

    # Filter by all given parameters
    if "etr_number" in query:
        records = records.filter(etr_number__contains=query["etr_number"])
        LOGGER.info("Filtered by ETR ID, # results: %d", len(records))

    if "etr_name" in query:
        records = records.filter(etr_name__contains=query["etr_name"])
        LOGGER.info("Filtered by ETR Name, # results: %d", len(records))

    if "etr_tier" in query:
        records = records.filter(etr_tier__contains=query["etr_tier"])
        LOGGER.info("Filtered by ETR Tier, # results: %d", len(records))

    if "etr_last_edited_by" in query:
        records = records.filter(
            etr_last_edited_by__contains=query["etr_last_edited_by"]
        )
        LOGGER.info("Filtered by Last Editor, # results: %d", len(records))

    if only_show_active:
        records = records.filter(etr_is_active=True)

    # Convert to JSON serializable format
    ret = []
    n_results = len(records)

    for record in records:
        record_dict = model_to_dict(record)
        record_dict["etr_last_edited_at"] = record.etr_last_edited_at

        ret.append(record_dict)

        if len(ret) == 100:
            break

    return JsonResponse(data={"records": ret, "nResults": n_results})


@csrf_exempt
@use_authentication
@tiering_users_only
def get_etr_id(request):
    """
    Get the id for an enterprise record with the matching ETR Name.

    Accepts:
        * modal_etr_name: string
        * record_etr_name: string

    Returns:
        * id: int
    """
    data = json.load(request)

    modal_etr_name = ""
    record_etr_name = ""

    if "modal_etr_name" in data:
        modal_etr_name = data["modal_etr_name"]
    if "record_etr_name" in data:
        record_etr_name = data["record_etr_name"]

    try:
        # Get record with matching name when creating new ETR from modal.
        if modal_etr_name:
            record_with_name = EnterpriseTiering.objects.get(etr_name=modal_etr_name)
            if record_with_name:
                return JsonResponse(data=record_with_name.id, safe=False)

        # Get record with matching name when updating an ETR Record's name.
        elif record_etr_name:
            record_with_name = EnterpriseTiering.objects.get(etr_name=record_etr_name)
            if record_with_name:
                return JsonResponse(data=record_with_name.id, safe=False)

    except EnterpriseTiering.DoesNotExist:
        return HttpResponse("No ETR ID found", status=400)

    return None


@csrf_exempt
@use_authentication
@tiering_users_only
def get_etr_pa_mappings(request):
    """
    Get JSON representation of EnterprisePAMapping table contents.

    Accepts: N/A

    Returns:
        * dict(data: list(EnterprisePAMapping dict))
    """

    ret = []

    # Get all ETR PA Mappings from the database
    etr_pa_mappings = EnterprisePAMapping.objects.order_by("etr_number").all()
    LOGGER.info("ETR PA Mappings len: %s", len(etr_pa_mappings))

    # Convert django model to dictionary
    for etr_pa_mapping in etr_pa_mappings:
        etr_pa_mapping_dict = model_to_dict(etr_pa_mapping)
        ret.append(etr_pa_mapping_dict)

    return JsonResponse(data=ret, safe=False)


@use_authentication
@tiering_users_only
@require_http_methods(["GET"])
def get_etr_contract_value_from_pmeo(_: HttpRequest, etr_id: int) -> JsonResponse:
    """
    View endpoint for: tiering/v1/enterprise/pmeo/contract-value/<int:etr_id>
    """
    try:
        LOGGER.info(
            "Calculating contract value from PMEO data for ETR (id: %s)", etr_id
        )
        etr_total_contract_value = calculate_contract_value_for_enterprise_record(
            etr_id
        )
        return JsonResponse(
            data={"etr_contract_value": etr_total_contract_value}, status=200
        )
    except Exception:
        return JsonResponse(
            f"Error: Failed to retrieve contract value from PMEO for ETR.",
            status=500,
            safe=False,
        )


@csrf_exempt
@use_authentication
@tiering_users_only
def check_if_program_in_tiering(request):
    """
    Get whether or not a program exists already in Tiering.

    Accepts:
        * pa_number: string

    Returns:
        * program_in_tiering: bool
    """

    data = json.load(request)
    pa_number = data["pa_number"].upper()
    program_exists = False
    program_name = ""

    # Get Tiering program if it exists.
    program_with_pa = ProjectTable.objects.filter(
        pa_number=pa_number, project_type="Pgm"
    ).first()

    if program_with_pa:
        program_exists = True
        program_name = program_with_pa.proj_description

    return JsonResponse(
        {"program_in_tiering": program_exists, "program_name": program_name}, safe=False
    )
