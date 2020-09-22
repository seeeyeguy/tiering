import json
import psycopg2
import logging
import pyodbc
from tiering.settings import DATABASES

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from dsa_auth.decorators import tiering_users_only, use_authentication
from score_calculator.models.ProjectTable import ProjectTable, SOURCE_USER_ENTERED
import score_calculator.utils.tiering_calculation as tiering_calculator
from score_calculator.utils.notification import send_email
from tiering.controllers.job_queue import enqueue_job
from tiering.models.pmeomdwh import PMEOMDWHMapping as PMM
from django.db import connections


LOGGER = logging.getLogger(__name__)

@csrf_exempt
@use_authentication
@tiering_users_only
def calculate_tiering(request):
    data = json.load(request)
    save = False

    if "save" in data:
        save = True
        del data["save"]

    save_as_new = False
    if "create_new" in data and data["create_new"]:
        save_as_new = True

        del data["create_new"]

        if "project" in data:
            del data["project"]
        if "forceCreateNew" in data:
            del data["forceCreateNew"]

    print("--- Incoming project (dict) ---")
    print(data)
    print("-------------------------------")
    if "irad_current_fy_cost" not in data:
        data["irad_current_fy_cost"] = None
    elif data["irad_current_fy_cost"] == "NaN":
        data["irad_current_fy_cost"] = None
    elif data["irad_current_fy_cost"] is not None:
        data["irad_current_fy_cost"] = float(data["irad_current_fy_cost"])

    if "annual_revenue_in_millions" not in data:
        data["annual_revenue_in_millions"] = None
    elif data["annual_revenue_in_millions"] == "NaN":
        data["annual_revenue_in_millions"] = None
    elif data["annual_revenue_in_millions"] is not None:
        data["annual_revenue_in_millions"] = float(data["annual_revenue_in_millions"])

    if "annual_oi_annual_gross_margin_in_millions" not in data:
        data["annual_oi_annual_gross_margin_in_millions"] = None
    elif data["annual_oi_annual_gross_margin_in_millions"] == "NaN":
        data["annual_oi_annual_gross_margin_in_millions"] = None
    elif data["annual_oi_annual_gross_margin_in_millions"] is not None:
        data["annual_oi_annual_gross_margin_in_millions"] = float(
            data["annual_oi_annual_gross_margin_in_millions"]
        )

    print(f"save_as_new = {save_as_new}")
    finance_manager = None
 
    try:
        # Tries connection to PMEOMDWH Database
        pa = data["pa_number"]
        print(f"PA Number = {pa}")
        cursor = connections['pmeomdwh'].cursor()
        cursor.execute("select finance_manager from prod.pmeo_metadata_view where project_id = '{}'".format(pa))
        row = cursor.fetchone()
        if row is not None:
            finance_manager = row[0]
        print(f"Finance Manager = {finance_manager}")
        # dbHost = DATABASES['pmeomdwh']['HOST']
        # dbUsername = DATABASES['pmeomdwh']['USER']
        # dbPassword = DATABASES['pmeomdwh']['PASSWORD']
        # dbDriver = DATABASES['pmeomdwh']['OPTIONS']['driver']
        # LOGGER.error("Step 0")
        # print(f"Driver = {dbDriver}")
        # print(f"Host = {dbHost}")
        # print(f"Username = {dbUsername}")
        # print(f"Password = {dbPassword}")
        # cnxn = pyodbc.connect('DRIVER={%s};SERVER=%s;DATABASE=%s;UID=%s;PWD=%s' % (dbDriver, dbHost, PMM, dbUsername, dbPassword))
        # LOGGER.error("Step 1")
        # rows = PMM.objects.all()[:10]
        # for row in rows:
        #     print(f"Project ID = {row.project_id}")
        # LOGGER.error("Step 2", rows[0])
        # finance_manager = rows[0].finance_manager
        # print(f"Finance Manager = {finance_manager}")

    except (Exception, psycopg2.Error) as error :
        LOGGER.error("PMEOMDWH Connection failed: check password", error)

    if not save_as_new:
        try:
            # Get if already exists
            project = ProjectTable.objects.get(id=data["project"])
            
            data["id"] = data["project"]
            del data["project"]
            
            # Update Fields
            project.proj_description = data["proj_description"]
            project.sector = data["sector"]
            project.project_type = data["project_type"]
            project.segment = data["segment"]
            project.irad_current_fy_cost = data["irad_current_fy_cost"]
            project.annual_revenue_in_millions = data["annual_revenue_in_millions"]
            project.annual_oi_annual_gross_margin_in_millions = data[
                "annual_oi_annual_gross_margin_in_millions"
            ]
            project.opportunity_id = data["opportunity_id"]
            project.pa_number = data["pa_number"]
            project.division = data["division"]
            project.mp = data["mp"]
            if finance_manager is not None:
                print(f"Before Change Finance Manager = {finance_manager}")
                print(f"Project Finance Manager = {project.finance_manager}")
                if project.finance_manager != finance_manager:
                    project.finance_manager = finance_manager
                print(f"After Change Finance Manager = {finance_manager}")
                print(f"Project Finance Manager = {project.finance_manager}")
            else:
                project.finance_manager = "Not Specified"
            project.contract_type = data["contract_type"]
            project.customer = data["customer"]
            project.dependency = data["dependency"]
            project.mr = data["mr"]
            project.schedule = data["schedule"]
            project.strategic = data["strategic"]
            project.sub_k_sc = data["sub_k_sc"]
            project.technical = data["technical"]
            project.proposal_contract_type = data["proposal_contract_type"]
            project.strategic_importance = data["strategic_importance"]
            project.program_type = data["program_type"]
            project.solution_type = data["solution_type"]
            project.teaming_content = data["teaming_content"]
            project.international_domestic_commercial = data["international_domestic_commercial"]
            project.total_discretionary_investment = data["total_discretionary_investment"]
            project.sole_source = data["sole_source"]
            project.prime_vs_sub = data["prime_vs_sub"]
            project.proposed_tier = data["proposed_tier"]
            project.proposed_tier_justification = data["proposed_tier_justification"]
            project.override_tier = data["override_tier"]
            project.last_edited_by = data["last_edited_by"]
            project.is_active = data["is_active"]
            project.comments = data["comments"]
            project.original_source = (
                data["original_source"]
                if "original_source" in data
                else SOURCE_USER_ENTERED
            )

        except ProjectTable.DoesNotExist:
            if "save" in data:
                del data["save"]

            if "project" in data:
                del data["project"]

            # Else create new
            save_as_new = True
        except KeyError:
            if "save" in data:
                del data["save"]
            if "forceCreateNew" in data:
                del data["forceCreateNew"]

            project = ProjectTable(**data)

    if save_as_new:
        # Ensure this is a __new__ project
        project = ProjectTable(**data)
        pa = data["pa_number"]
        print(f"New PA Number = {pa}")

    results = tiering_calculator.calculate_tiering(
        project, save=save, save_as_new=save_as_new
    )

    if save:
        enqueue_job(project.id)

    return JsonResponse(results)