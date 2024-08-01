import os
import logging
import json
import glob
from functools import cmp_to_key

from django.forms.models import model_to_dict
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from reversion.models import Version

from dsa_auth.decorators import (
    tiering_users_only,
    tiering_admins_only,
    use_authentication,
)
from score_calculator.models.ProjectTable import ProjectTable
from score_calculator.models.SummaryHelper import SummaryHelper
from score_calculator.models.ProposalSummaryHelper import ProposalSummaryHelper
from score_calculator.utils.query import get_pursuit_priorities
from score_calculator.utils.revisions import get_versions_for_project
from tiering.controllers.pmeo_metadata import get_if_pa_active
from tiering.controllers.crm_data import get_if_crm_active
from tiering.utils.tabletools import get_unique
from tiering.utils.pmeo_utils import get_pmeo_fields
from tiering.utils.crm_utils import get_crm_data

from tiering.settings import BASE_DIR

LOGGER = logging.getLogger(__name__)

MODE = os.getenv("MODE", "dev")
COMPOSE_PROJECT_NAME = os.getenv("COMPOSE_PROJECT_NAME")
TMP_DIR = "/tmp/"

###################
# Helper functions
###################


def sort_tiering_options(elements):
    """ Sorts the given list of strings by their leading integer.
        Expects data like the follows:
        * 1 - Very Reasonable
        * 9 - Critical
        * 13 - Adverse """

    def compare(el1, el2):
        if el1 and not el2:
            return 1

        if el2 and not el1:
            return -1

        if not el1 and not el2:
            return -1

        num_1 = int(el1.split()[0])
        num_2 = int(el2.split()[0])

        if num_1 < num_2:
            return -1
        if num_1 > num_2:
            return 1
        return 0

    return sorted(elements, key=cmp_to_key(compare))


###################
# View Endpoints
###################


@csrf_exempt
@use_authentication
@tiering_users_only
def fetch_project_data(request):
    """ Get a single project, either by name (latest version)
        or by version_id (specified version) """
    data = json.load(request)
    LOGGER.info("Request data: %s", str(data))

    # Load a specific version of a project
    try:
        if "version_id" in data:
            LOGGER.info("Load project version: %d", data["version_id"])
            version = Version.objects.get(id=data["version_id"])

            ret = version.field_dict
            ret["version_id"] = version.id

            return JsonResponse(data=ret)

        # Methods that involve reading from the ProjectTable
        project = None

        # Load the latest version of a project
        if "project_id" in data:
            # Obtains ID from the most recent change
            project_id = data["project_id"]
            LOGGER.info("Load project: %s", project_id)

            project = ProjectTable.objects.get(id=project_id)

        cond_pa = "pa_number" in data
        cond_pd = "proj_description" in data

        if cond_pd and cond_pa and data["pa_number"] != "":
            filtered = ProjectTable.objects.filter(
                proj_description=data["proj_description"], pa_number=data["pa_number"]
            )
            if len(filtered) == 0:
                return HttpResponse(
                    "No projects have that PA/Name combination", status=400
                )

            project = filtered[0]
            # Reach out to PMEO MD and ensure is_active & is_active_locked
            # are correctly set in Tiering
            pa_active = get_if_pa_active(project.pa_number, project.segment)
            if pa_active["is_active_locked"]:
                project.is_active = pa_active["is_active"]
                project.is_active_locked = True
            else:
                project.is_active_locked = False

        elif "opportunity_id" in data and data["opportunity_id"] != "":
            filtered = ProjectTable.objects.filter(
                opportunity_id=data["opportunity_id"]
            )
            if len(filtered) == 0:
                return HttpResponse("No projects have this CRM ID", status=400)
            project = filtered[0]

        response = 0
        if project is not None:
            project.save_without_date_update()

            ret = model_to_dict(project)

            # Add datetime data ommitted by Django's model_to_dict
            ret["last_edited_at"] = project.last_edited_at
            ret["project_id"] = project.id

            response = JsonResponse(data=ret)

        else:
            response = JsonResponse(data={})

        return response

    except ProjectTable.DoesNotExist:
        return JsonResponse(data={})


@csrf_exempt
@use_authentication
@tiering_users_only
def check_if_pa_active(request):
    """ Checks if a given PA is active in the given Segment
        according to PMEO MD request is expected to contain
        the key `pa_number`

        Response will supply a JSON of the following form:
        {
            "is_active": Boolean or None,
            "is_active_locked": Boolean
        }

        "is_active" is set to match the whatever PMEO MD dictates
            if the PA is found. It is None if the PA is not found.

        "is_active_locked" is True if the PA was found in PMEO MD
            and False otherwise.
    """
    data = json.load(request)

    # Initial assumptions/fallback case
    is_active = None
    is_active_locked = False

    pa_active = get_if_pa_active(data["pa_number"], data["segment"])
    if pa_active["is_active_locked"]:
        is_active = pa_active["is_active"]
        is_active_locked = True
    else:
        is_active_locked = False

    return JsonResponse(
        data={"is_active": is_active, "is_active_locked": is_active_locked}
    )


@csrf_exempt
@use_authentication
@tiering_users_only
def check_if_crm_active(request):
    """
    Checks if a given CRM ID is active according to CRM
    data request expected to contain the key 'crm_id'
    """
    data = json.load(request)

    crm_active = get_if_crm_active(data["crm_id"])

    return JsonResponse(
        data={
            "is_active": crm_active["is_active"],
            "is_active_locked": crm_active["is_active_locked"],
        }
    )


@csrf_exempt
@use_authentication
@tiering_users_only
def get_dropdowns(request):
    """ Returns a JSON repr of various dropdown lists used on the front end """
    return JsonResponse(
        {
            "projects": get_unique(ProjectTable, "proj_description"),
            "contract_types": sort_tiering_options(
                get_unique(SummaryHelper, "contract_type")
            ),
            "customers": sort_tiering_options(get_unique(SummaryHelper, "customer")),
            "schedules": sort_tiering_options(get_unique(SummaryHelper, "schedule")),
            "technicals": sort_tiering_options(get_unique(SummaryHelper, "technical")),
            "dependencies": sort_tiering_options(
                get_unique(SummaryHelper, "dependency")
            ),
            "subkscs": sort_tiering_options(
                get_unique(SummaryHelper, "sub_k_suppply_chain")
            ),
            "mrs": sort_tiering_options(
                get_unique(SummaryHelper, "management_reserve")
            ),
            "strategics": sort_tiering_options(get_unique(SummaryHelper, "strategic")),
        }
    )


@use_authentication
@tiering_users_only
@csrf_exempt
@use_authentication
@csrf_exempt
def get_proposal_dropdowns(request):
    """ Returns a JSON repr of various proposal dropdown lists used on the front end """
    return JsonResponse(
        {
            "projects": get_unique(ProjectTable, "proj_description"),
            "proposal_contract_types": sort_tiering_options(
                get_unique(ProposalSummaryHelper, "proposal_contract_type")
            ),
            "strategic_importances": sort_tiering_options(
                get_unique(ProposalSummaryHelper, "strategic_importance")
            ),
            "program_types": sort_tiering_options(
                get_unique(ProposalSummaryHelper, "program_type")
            ),
            "solution_types": sort_tiering_options(
                get_unique(ProposalSummaryHelper, "solution_type")
            ),
            "sole_sources": sort_tiering_options(
                get_unique(ProposalSummaryHelper, "sole_source")
            ),
            "l3harris_roles": sort_tiering_options(
                get_unique(ProposalSummaryHelper, "l3harris_role")
            ),
            "strategic_beachheads": sort_tiering_options(
                get_unique(ProposalSummaryHelper, "strategic_beachhead")
            ),
            "opportunity_types": sort_tiering_options(
                get_unique(ProposalSummaryHelper, "opportunity_type")
            ),
        }
    )


@csrf_exempt
@use_authentication
@tiering_users_only
def fetch_revision_list(request):
    """ Get a list of revisions for a specific project """
    project_id = json.load(request)["project_id"]

    project = ProjectTable.objects.get(id=project_id)

    return JsonResponse(data=get_versions_for_project(project), safe=False)


@csrf_exempt
@use_authentication
@tiering_users_only
def pmeo_data(request):
    """ Get the fields from PMEOMDWH for a specific project """
    data = json.load(request)
    pa = data["pa_number"].upper()

    try:
        result = get_pmeo_fields(pa)
        finance_manager = result["finance_manager"]
        contract_manager = result["contract_manager"]
        program_manager = result["project_manager"]
        business = result["business"]
        segment = result["segment"]
        sector = result["sector"]
        division = result["division"]
        major_project = result["major_project"]
        start_date = result["start_date"]
        end_date = result["end_date"]
        contract_value = result["contract_value"]
        contract_type = result["contract_type"]
        project_name = result["project_name"]
    # pylint: disable=bare-except
    except:
        finance_manager = None
        contract_manager = None
        program_manager = None
        business = None
        segment = None
        sector = None
        division = None
        major_project = None
        start_date = None
        end_date = None
        contract_value = None
        contract_type = None
        project_name = None

    return JsonResponse(
        {
            "FinanceManager": finance_manager,
            "ContractManager": contract_manager,
            "ProgramManager": program_manager,
            "StartDate": start_date,
            "EndDate": end_date,
            "ContractValue": contract_value,
            "ContractType": contract_type,
            "BusinessUnit": business,
            "segment": segment,
            "sector": sector,
            "division": division,
            "mp": major_project,
            "ProjectName": project_name,
        },
        safe=False,
    )


@csrf_exempt
@use_authentication
@tiering_users_only
def crm_data(request):
    """ Get the fields from CRM for a specific project """
    data = json.load(request)
    crm_id = data["crm_id"]
    result = get_crm_data(crm_id)
    project_id = None

    try:
        project_id = data["project_id"]

        # Immediately update BDM & BDM Email field
        project = ProjectTable.objects.get(id=project_id)
        if result["owner_name"]:
            project.bd_manager = result["owner_name"]

        if result["owner_email"]:
            # Expected to be stored as str repr of list.
            project.bd_manager_email = str(result["owner_email"])

        project.save_without_date_update()
    except KeyError:
        # New project currently being made (so nothing to save)
        pass

    return JsonResponse(
        {
            "OpportunityName": result["opportunity_name"],
            "EstimatedValue": result["estimated_value"],
            "Segment": result["segment"],
            "Sector": result["sector"],
            "Division": result["division"],
            "ContractType": result["contract_type"],
            "CompetitionType": result["competition_type"],
            "L3HarrisRole": result["l3harris_role"],
            "BDManager": result["owner_name"],
            "OpportunityType": result["opportunity_type"],
        },
        safe=False,
    )


@csrf_exempt
@use_authentication
@tiering_admins_only
def fetch_project_strategic_importance(request):
    """ Get strategic importance for PA based on pursuit priority."""

    strategic_importance = ""

    data = json.load(request)
    proj_opportunity_name = data["opportunity_name"]
    proj_sector = data["sector"]

    # Get the strategic importance specified by the pursuit priority
    try:
        ret = get_pursuit_priorities(
            proj_opportunity_name=proj_opportunity_name, proj_sector=proj_sector
        )
        if ret["nResults"] == 1:
            strategic_importance = ret["priorities"][0]["priority_level"]

    except (IndexError, Exception) as exc:

        LOGGER.error(
            """
            The following error occurred %s;
            while retrieving pursuit priority level.
            """,
            exc,
        )

    return JsonResponse({"StrategicImportance": strategic_importance}, safe=False)


@csrf_exempt
@use_authentication
@tiering_users_only
def fetch_project_id(request):
    """ Get the id for a project with the matching PA Number or CRM ID """
    data = json.load(request)

    PROGRAM = "Pgm"
    PROPOSAL = "Proposal"

    modal_pa_number = data["modal_pa_number"]
    modal_opportunity_id = data["modal_opportunity_id"]
    project_type = data["project_type"]
    project_pa_number = data["project_pa_number"]
    project_opportunity_id = data["project_opportunity_id"]

    try:
        # Get Program with matching PA Number
        if modal_pa_number:
            project_with_pa = ProjectTable.objects.get(
                pa_number=modal_pa_number, project_type=PROGRAM
            )
            if project_with_pa:
                return JsonResponse(data=project_with_pa.id, safe=False)

        elif project_pa_number and project_type == PROGRAM and not modal_opportunity_id:
            project_with_pa = ProjectTable.objects.get(
                pa_number=project_pa_number, project_type=PROGRAM
            )
            if project_with_pa:
                return JsonResponse(data=project_with_pa.id, safe=False)

        # Get Opportunity with matching CRM ID
        if modal_opportunity_id:
            project_with_crm = ProjectTable.objects.get(
                opportunity_id=modal_opportunity_id, project_type=PROPOSAL
            )
            if project_with_crm:
                return JsonResponse(data=project_with_crm.id, safe=False)

        elif (
            project_opportunity_id and project_type == PROPOSAL and not modal_pa_number
        ):
            project_with_crm = ProjectTable.objects.get(
                opportunity_id=project_opportunity_id, project_type=PROPOSAL
            )
            if project_with_crm:
                return JsonResponse(data=project_with_crm.id, safe=False)

    except ProjectTable.DoesNotExist:
        return JsonResponse(data={})

    return None


@csrf_exempt
@use_authentication
@tiering_admins_only
def fetch_complete_tiering_table_report_timestamp(request):
    """ Get the timestamp of the generated complete tiering table report. """

    compose_project_formatted = COMPOSE_PROJECT_NAME.strip('"')
    file_name_search = ""
    if MODE == "prod":
        file_name_search = "tiering_complete_export_*.xlsx"
    else:
        file_name_search = f"{compose_project_formatted}_complete_export_*.xlsx"
    PATH = os.path.join(BASE_DIR, TMP_DIR)

    # Get a list of all the file paths in the specified directory that contain
    # the export name.
    file_list = glob.glob(f"{PATH}{file_name_search}")

    # At this point, there should only be one export file since old exports
    # should've been removed.
    if len(file_list) > 1:
        LOGGER.error("Error getting Complete Tiering Table Report timestamp.")
        return HttpResponse(
            "Error getting Complete Tiering Table Report timestamp.", status=500
        )

    if len(file_list) == 0:
        return JsonResponse({"last_updated": None}, safe=False)

    file_name = file_list[0]
    return JsonResponse({"last_updated": file_name[-24:-5]}, safe=False)
