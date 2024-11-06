import logging
import json
from datetime import date, datetime, timedelta

# from collections import Counter
import re

from django.db import transaction
from dateutil import parser

import requests
import reversion

# import nltk
from score_calculator.models.ProjectTable import ProjectTable, SOURCE_PMEO
from score_calculator.utils.notification import send_email
from tiering import settings
from tiering.controllers.job_queue import enqueue_job, retry_failed_ingest_email
from tiering.models.IngestLog import IngestLog
from tiering.models.PIMIngestFilters import PIMIngestFilters
from tiering.models.pmeomdwh import PMEOMDWHMapping
from tiering.models.UsePIMIngestFilters import UsePIMIngestFilters
from tiering.settings import DEV_ENGINEERS
from tiering.utils.pmo_exception import PMOException

LOGGER = logging.getLogger(__name__)

# First date we care about PIM programs for
FIRST_EVER_DATE = parser.parse("06/01/2020")

# PA formats that we want to exclude.
PA_FORMATS_TO_EXCLUDE = [re.compile(r"N.*\..*"), re.compile(r"PD.*")]

# PIM endpoints
PIM_DEPLOYMENT = "http://uspby1lnhdped02.gcsd.harris.com:9312"
PIM_DATE_QUERY_URL = f"{PIM_DEPLOYMENT}/PIM/projects/date_added_in_range"
PIM_DATE_CURSOR_QUERY_URL = (
    f"{PIM_DEPLOYMENT}/PIM/projects_by_cursor/date_added_in_range"
)

# Other constants we need
HEADERS = {"Content-Type": "application/json"}
SUCCESS_RESPONSE = 200
BAD_REQUEST = 400
METHOD_NOT_ALLOWED = 405
IM_A_TEAPOT = 418
INTERNAL_SERVER_ERROR = 500
BAD_GATEWAY = 502
FAILED_INGEST_JOB_NAME = "retry_failed_ingest"
ARG_LENGTH_USING_MANUAL_DATES = 3
DATE_FORMAT_STR = "%m/%d/%Y"

# These constants are being commented out because of an SSL error
# from NLTK that is preventing Tiering from ingesting new projects.
# See PMO-1451 for more details.

# Constants needed for word detection to exlude it from ingest
# nltk.download("brown")
# ENGLISH = set(w.upper() for w in nltk.corpus.brown.words())
# DICTIONARY = Counter(ENGLISH)
# MAX_WORD_LENGTH = max(map(len, DICTIONARY))
# TOTAL = float(sum(DICTIONARY.values()))


def get_next_date_range():
    """Get the last ingested date."""

    # Assume this is first run
    latest_ingest_end_date = FIRST_EVER_DATE

    # If not first run, skip until end of last ingest
    if IngestLog.objects.all():
        latest_ingest_end_date = IngestLog.objects.latest(
            "ingest_end_date"
        ).ingest_end_date

    today = date.today()

    # Return paramenters are expected to be two dates in
    # the order: start_date, end_date
    return (latest_ingest_end_date, today)


# These functions are being commented out because of an SSL error
# from NLTK that is preventing Tiering from ingesting new projects.
# See PMO-1451 for more details.

# def word_prob(word):
#     """Returns the value for specified key divided by total"""

#     return DICTIONARY[word] / TOTAL


# Segmenting words using vitebri_segment
# For more information understanding the algorithm, refer to this link:
# https://stackoverflow.com/questions/11447859/need-help-understanding-this-python-viterbi-algorithm
# def vitebri_segment(text):
#     """
#     Given a text value, this function will segment the words
#     (e.g wickedweather --> [wicked, weather])
#     Returns: Segmented words
#     """
#     probs, lasts = [1.0], [0]

#     for i in range(1, len(text) + 1):
#         prob_k, k = max(
#             (probs[j] * word_prob(text[j:i]), j)
#             for j in range(max(0, i - MAX_WORD_LENGTH), i)
#         )
#         probs.append(prob_k)
#         lasts.append(k)

#     i = len(text)
#     words = []
#     while i > 0:
#         words.append(text[lasts[i] : i])
#         i = lasts[i]
#     words.reverse()
#     return words


def populate_pim_filters():
    """
    Creates a dictionary based on the contents of the PIMIngestFilters table.
    This is done to reduce the amount of times we query the model.

    Accepts:
        * N/A

    Returns:
        * Dictionary of PIM filters.
    """

    valid_segments = []
    valid_contract_types = []
    invalid_pas = []
    invalid_special_pas = []
    invalid_divisions = []
    invalid_sectors = []

    # Segments we want data for.
    for valid_segment in PIMIngestFilters.objects.filter(pim_filter="Valid Segments"):
        valid_segments.append(valid_segment.pim_filter_value)

    # Contract types we want to ingest PIM rows for. Case insensitive.
    for valid_contract_type in PIMIngestFilters.objects.filter(
        pim_filter="Valid Contract Types"
    ):
        valid_contract_types.append(valid_contract_type.pim_filter_value)

    # PAs that contain these strings will be excluded.
    for invalid_pa in PIMIngestFilters.objects.filter(pim_filter="Invalid PA strings"):
        invalid_pas.append(invalid_pa.pim_filter_value)

    # PAs that contain these strings will be excluded if they meet specific criteria.
    for invalid_special_pa in PIMIngestFilters.objects.filter(
        pim_filter="Special Invalid PA strings"
    ):
        invalid_special_pas.append(invalid_special_pa.pim_filter_value)

    # Divisions that include these strings will be exluded.
    for invalid_division in PIMIngestFilters.objects.filter(
        pim_filter="Invalid Divisions"
    ):
        invalid_divisions.append(invalid_division.pim_filter_value)

    # Sectors we want to exclude.
    for invalid_sector in PIMIngestFilters.objects.filter(pim_filter="Invalid Sectors"):
        invalid_sectors.append(invalid_sector.pim_filter_value)

    return {
        "valid_segments": valid_segments,
        "valid_contract_types": valid_contract_types,
        "invalid_pas": invalid_pas,
        "invalid_special_pas": invalid_special_pas,
        "invalid_divisions": invalid_divisions,
        "invalid_sectors": invalid_sectors,
    }


def populate_use_pim_filters():
    """
    Creates a dictionary based on the contents of the UsePIMIngestFilters table.
    This is done to reduce the amount of times we query the model.

    Accepts:
        * N/A

    Returns:
        * Dictionary of Use PIM filters.
    """

    use_valid_segments = (
        UsePIMIngestFilters.objects.filter(pim_filter="Valid Segments")
        .first()
        .use_pim_filter
    )
    use_valid_contract_types = (
        UsePIMIngestFilters.objects.filter(pim_filter="Valid Contract Types")
        .first()
        .use_pim_filter
    )
    use_invalid_pas = (
        UsePIMIngestFilters.objects.filter(pim_filter="Invalid PA strings")
        .first()
        .use_pim_filter
    )
    use_invalid_special_pas = (
        UsePIMIngestFilters.objects.filter(pim_filter="Special Invalid PA strings")
        .first()
        .use_pim_filter
    )
    use_invalid_formats = (
        UsePIMIngestFilters.objects.filter(pim_filter="Invalid Formats")
        .first()
        .use_pim_filter
    )
    use_invalid_divisions = (
        UsePIMIngestFilters.objects.filter(pim_filter="Invalid Divisions")
        .first()
        .use_pim_filter
    )
    use_invalid_sectors = (
        UsePIMIngestFilters.objects.filter(pim_filter="Invalid Sectors")
        .first()
        .use_pim_filter
    )

    return {
        "use_valid_segments": use_valid_segments,
        "use_valid_contract_types": use_valid_contract_types,
        "use_invalid_pas": use_invalid_pas,
        "use_invalid_special_pas": use_invalid_special_pas,
        "use_invalid_formats": use_invalid_formats,
        "use_invalid_divisions": use_invalid_divisions,
        "use_invalid_sectors": use_invalid_sectors,
    }


def use_ingest_filter(entry_value, pim_filter_values, current_pim_filter):
    """
    Given an entry value, return True if the entry must be excluded from the
    ingest by testing its properties against a filter's contraints.

    Parameters:
    * entry_value: A field of a PIM project. e.g. segment, project_id, etc.
    * pim_filter_values: A list(string) of values for a single filter.
    * current_pim_filter: The type of PIM Filter we are checking for.

    Return:
    * True if the entry contains a property that meets the
    exclusion rule of the given filter.
    * False otherwise
    """

    filter_types_to_ingest = ["Valid Segments", "Valid Contract Types"]
    invalid_filter_to_exclude = ["Invalid Sectors"]

    for current_value in pim_filter_values:
        # Filtering for values we want to ingest.
        # Used for filtering Segment and Contract Type.
        if current_pim_filter in filter_types_to_ingest:
            pim_filter_values = [value.lower() for value in pim_filter_values]
            if entry_value.lower() not in pim_filter_values:
                return True

        # Filtering for values we do not want to ingest.
        # Used for filtering Sector
        elif current_pim_filter in invalid_filter_to_exclude:
            if entry_value.lower() in current_value.lower():
                return True
        # Filtering for if current value contains an invalid string.
        # Used for PA Number, Special PA Number, and Division.
        elif current_value.lower() in entry_value.lower():
            if current_pim_filter == "Special Invalid PA strings" and (
                len(entry_value) == 4 or len(entry_value) == 5
            ):
                return False

            return True

    return False


def entry_needs_to_be_excluded(entry, pim_filters, use_pim_filters):
    """
    Given an entry and a list of pim filters, return True if the entry must be
    excluded from the ingest by testing its properties with the rules
    for exclusion.

    Parameters:
    entry: A dictionary containing a PIM project.
    pim_filters: A dictionary containing ingest constraints.

    Return:
    True if the entry contains a property that meets one of the
    exclusion rules and therefore must be excluded from the ingest,
    False otherwise
    """

    # Verify if entry contains a property that meets the exclusion rules.
    exclude_entry = False

    if entry.contract_type in ("IRAD", "IR&D"):
        exclude_entry = True

    # Valid Segments filter.
    if use_pim_filters["use_valid_segments"] and not exclude_entry:
        if entry.segment:
            exclude_entry = use_ingest_filter(
                entry.segment, pim_filters["valid_segments"], "Valid Segments"
            )
        # We only accept "SAS" segment, so null values are not accepted.
        else:
            exclude_entry = True

    # Valid Contract Types filter.
    if (
        use_pim_filters["use_valid_contract_types"]
        and not exclude_entry
        and entry.contract_type
    ):
        exclude_entry = use_ingest_filter(
            entry.contract_type,
            pim_filters["valid_contract_types"],
            "Valid Contract Types",
        )

    # Invalid PA strings filter.
    if use_pim_filters["use_invalid_pas"] and not exclude_entry and entry.project_id:
        exclude_entry = use_ingest_filter(
            entry.project_id, pim_filters["invalid_pas"], "Invalid PA strings"
        )

    # Special Invalid PA strings filter.
    if (
        use_pim_filters["use_invalid_special_pas"]
        and not exclude_entry
        and entry.project_id
    ):
        exclude_entry = use_ingest_filter(
            entry.project_id,
            pim_filters["invalid_special_pas"],
            "Special Invalid PA strings",
        )

    # Invalid PA formats filter.
    if (
        use_pim_filters["use_invalid_formats"]
        and not exclude_entry
        and entry.project_id
    ):
        for filter_out_pa_format in PA_FORMATS_TO_EXCLUDE:
            if filter_out_pa_format.search(entry.project_id) is not None:
                return True

    # Invalid Divisions filter.
    if (
        use_pim_filters["use_invalid_divisions"]
        and not exclude_entry
        and entry.division
    ):
        exclude_entry = use_ingest_filter(
            entry.division, pim_filters["invalid_divisions"], "Invalid Divisions"
        )

    # Invalid Sectors filter.
    if use_pim_filters["use_invalid_sectors"] and not exclude_entry and entry.sector:
        exclude_entry = use_ingest_filter(
            entry.sector, pim_filters["invalid_sectors"], "Invalid Sectors"
        )

    # These checks are being commented out because of an SSL error
    # from NLTK that is preventing Tiering from ingesting new projects.
    # See PMO-1451 for more details.

    # Checking to see if there are words in project_id
    # in nltk's corpus brown words package
    # if set([entry["project_id"].upper()]).issubset(ENGLISH):
    #     return True

    # Get segmented words in a list
    # segmented_words = vitebri_segment(entry["project_id"].upper())

    # for segments in segmented_words:
    #     if (
    #         not segments.isnumeric()
    #         and not segments.replace(".", "", 1).isnumeric()
    #         and len(segments) > 3
    #         and segments in ENGLISH
    #     ):
    #         return True

    return exclude_entry


def get_ingest_exception(response, endpoint_name, start_date, end_date):
    """
    Generates PMOException if response indicates ingest failure.

    Parameters:
    response: A Response object from PIM
    endpoint_name: A string denoting which PIM endpoint was used
    start_date: Datetime object passed to PIM
    end_date: Datetime object passed to PIM

    Return:
    None if no ingest failure occurred, otherwise a PMOException
    object describing the failure.

    """
    err = None

    if response.status_code == BAD_REQUEST:
        err = PMOException(
            message=(
                f"{endpoint_name}: Invalid inputs to date range endpoint: "
                + f"start_date: {start_date}, end_date: {end_date}, "
                + f"Response: {response}"
            ),
            status=BAD_REQUEST,
        )
    elif response.status_code == METHOD_NOT_ALLOWED:
        err = PMOException(
            message=f"{endpoint_name} unavailable", status=METHOD_NOT_ALLOWED
        )
    elif response.status_code == INTERNAL_SERVER_ERROR:
        err = PMOException(
            message=(
                f"{endpoint_name}: Internal server error; "
                + f"Response: {response.text}"
            ),
            status=INTERNAL_SERVER_ERROR,
        )
    elif response.status_code == BAD_GATEWAY:
        err = PMOException(
            message=(
                f"{endpoint_name}: Bad Gateway error; " + f"Response: {response.text}"
            ),
            status=INTERNAL_SERVER_ERROR,
        )
    elif response.status_code != SUCCESS_RESPONSE:
        err = PMOException(
            message=(
                f"{endpoint_name}: Unanticipated ingest error; "
                + f"Response (status {response.status_code}): {response.text}"
            ),
            status=IM_A_TEAPOT,
        )

    return err


def extract_from_pim(start_date, end_date, query_url, endpoint_name):
    """
    Invokes PIM's REST API date range endpoint to get records
    of projects within a date range.

    Parameters:
    start_date: Start of period to get new PIM projects
    end_date: End of period to get new PIM projects
    query_url: REST endpoint URL for PIM
    endpoint_name: String denoting which endpoint is used

    Return:
    results: list of value dicts per project
    err: A PMOException object describing ingest failure, or None
    """
    err = None
    results = []

    # This is the original session-based date range endpoint.
    try:
        response = requests.post(
            query_url,
            headers=HEADERS,
            data=json.dumps(
                {
                    "start_date": start_date.strftime("%Y/%m/%d"),
                    "end_date": end_date.strftime("%Y/%m/%d"),
                }
            ),
        )

        # Check for failure
        err = get_ingest_exception(response, endpoint_name, start_date, end_date)
        if err is not None:
            raise err

        # Attempt decoding
        results = json.loads(response.text)
    except (json.decoder.JSONDecodeError, Exception) as exc:
        LOGGER.error(
            """
            The following error ocurred: %s; while making a request
            to the PIM API.
            """,
            exc,
        )
        results = []

    return results, err


# pylint: disable=too-many-branches
# pylint: disable=too-many-statements
def run(*args):
    """
    This script is resonsible for the PIM ingest into Tiering's
    production database.
    """

    ingest_failed = False
    session_err = None
    cursor_err = None
    results = []
    start_date = None
    end_date = None

    # Get the date ranges for the PIM API request.
    # docker-compose exec api python manage.py runscript tiering.cron.PIMIngest
    # --script-args extract_from_pim pim_start=MM/DD/YYYY pim_end=MM/DD/YYYY
    # If using manual date range, both pim_start and pim_end are necessary.
    if len(args) >= ARG_LENGTH_USING_MANUAL_DATES:
        try:
            if "pim_start" in args[1] and "pim_end" in args[2]:
                pim_start_split = args[1].split("=")
                pim_start_date = pim_start_split[1]

                pim_end_split = args[2].split("=")
                pim_end_date = pim_end_split[1]

                # Check date format to ensure it matches MM/DD/YYYY.
                validate_start_date = datetime.strptime(pim_start_date, DATE_FORMAT_STR)
                validate_end_date = datetime.strptime(pim_end_date, DATE_FORMAT_STR)

                if validate_start_date and validate_end_date:
                    start_date = parser.parse(pim_start_date)
                    end_date = parser.parse(pim_end_date)

        except ValueError as exc:
            LOGGER.error("Incorrect date format, should be MM/DD/YYYY")
            raise ValueError(exc)
    else:
        start_date, end_date = get_next_date_range()

    # Populate PIM filters with data from PIMIngestFilters table.
    pim_filters = populate_pim_filters()
    # Populate Use PIM filters with data from UsePIMIngestFilters table.
    use_pim_filters = populate_use_pim_filters()

    # Re-run the PIM ingest script. This will add new projects from PIM to
    # Tiering and send email notifications to managers.
    # Don't run the PIM ingest script if in development mode to hopefully lower
    # CPU utilization on production servers.
    # Can manually run the script using the following command:
    # docker-compose exec api python manage.py runscript tiering.cron.PIMIngest
    # --script-args extract_from_pim

    if settings.MODE != "dev" or "extract_from_pim" in args:
        results, session_err = extract_from_pim(
            start_date, end_date, PIM_DATE_QUERY_URL, "PIM session endpoint"
        )
    else:
        LOGGER.error(
            """Did not run PIM ingest because MODE is dev.
            Please add '--script-args extract_from_pim' to run manually.
            """
        )
        return

    # This is the alternative cursor-based endpoint if the first one fails.
    if session_err is not None:
        LOGGER.info("Switching to alternate endpoint...")
        results, cursor_err = extract_from_pim(
            start_date, end_date, PIM_DATE_CURSOR_QUERY_URL, "PIM cursor endpoint"
        )
    ingest_failed = not (cursor_err is None or session_err is None)

    # If PIM Ingest fails, then send an email to the development team
    if ingest_failed:
        try:
            email_list = json.loads(DEV_ENGINEERS)
            send_email(
                None,
                use_case="pim_failure",
                TO=email_list,
                force_send_email=False,
                message_details=(
                    f"Session endpoint error:\n{session_err}\n\n"
                    + f"Cursor endpoint error:\n{cursor_err}\n"
                ),
            )
        except (IndexError, TypeError, Exception) as exc:
            LOGGER.error(
                """
                An error occurred %s;
                while sending notification email to dev engineers.
                """,
                exc,
            )

    LOGGER.info(
        (
            f"Found {len(results)} new or changed projects in "
            + f"PIM for date range {start_date} --> {end_date}. Filtering..."
        )
    )

    projects = []

    for pa_number in results:
        pmeo_entry = PMEOMDWHMapping.objects.filter(project_id=pa_number[0]).first()

        if pmeo_entry:

            skip = entry_needs_to_be_excluded(pmeo_entry, pim_filters, use_pim_filters)
            if skip:
                continue

            if not ProjectTable.objects.filter(
                pa_number=pmeo_entry.project_id
            ).exists():
                new_project = ProjectTable(
                    pa_number=pmeo_entry.project_id,
                    project_type="Pgm",
                    last_edited_by="PMEO Automated Ingest",
                    is_active_locked=False,
                    original_source=SOURCE_PMEO,
                )
                new_project.update_external_fields(save=False)
                projects.append(new_project)

    # Insert new data in Atomic Transaction block-
    # If ingest partially fails we'd rather log it than have a
    # partial ingest marked as complete in the Ingest Logging table.
    LOGGER.info("Creating %d rows in Tiering...", len(projects))

    with transaction.atomic():
        # Insert into Tiering Projects Table
        for project in projects:
            with reversion.create_revision():
                project.save()
                reversion.set_comment(
                    "%s (%s)" % (project.last_edited_at, project.last_edited_by)
                )
                try:
                    success = send_email(project, use_case="ingest")
                except (IndexError, TypeError, Exception):
                    success = False

                if not success:
                    # Try again tomorrow
                    enqueue_job(
                        project.id,
                        delay=timedelta(days=1),
                        job_function=retry_failed_ingest_email,
                        job_function_args={
                            "project_id": project.id,
                            "job_name": FAILED_INGEST_JOB_NAME,
                        },
                    )

        # Insert into Ingest Logging Table
        IngestLog.objects.create(
            date_job_run=date.today(),
            ingest_start_date=start_date,
            ingest_end_date=end_date,
            ingested_row_count=len(projects),
        )

    print("Done, goodbye!")
