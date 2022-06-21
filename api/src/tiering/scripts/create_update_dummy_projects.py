import logging
from django.db import transaction

from score_calculator.models.ProjectTable import ProjectTable


LOGGER = logging.getLogger(__name__)


def create_update_dummy_projects():
    """
    Create/update dummy projects to faciliate automated testing.
    """

    projects = [
        dict(
            proj_description="TATProgram",
            project_type="Pgm",
            is_active=True,
            is_active_locked=False,
            last_edited_by="Unknown",
            pa_number="0001",
            opportunity_id="",
            segment="SAS",
            sector="Electronic Warfare",
            division="Defensive Solutions",
            irad_current_fy_cost=None,
            annual_oi_annual_gross_margin_in_millions=10,
            annual_revenue_in_millions=10,
            contract_type="9 - Fixed Price (or IRAD)",
            proposal_contract_type="",
            customer="9 - Very Difficult",
            schedule="9 - No Slack",
            technical="9 - Never Been Done Before",
            dependency="9 - Major Effort",
            sub_k_sc="9 - Small Business Sole Source Dependence / Larger Sub-K Content",
            mr="9 - No MR",
            strategic="9 - Critical",
            strategic_importance="",
            program_type="",
            solution_type="",
            sole_source="",
            l3harris_role="",
            strategic_beachhead="",
            opportunity_type="",
        ),
        dict(
            proj_description="TATIR&D",
            project_type="IRAD",
            is_active=True,
            is_active_locked=False,
            last_edited_by="Unknown",
            pa_number="0002",
            opportunity_id="",
            segment="SAS",
            sector="Electronic Warfare",
            division="Defensive Solutions",
            irad_current_fy_cost=10,
            annual_oi_annual_gross_margin_in_millions=None,
            annual_revenue_in_millions=None,
            contract_type="9 - Fixed Price (or IRAD)",
            proposal_contract_type="",
            customer="9 - Very Difficult",
            schedule="9 - No Slack",
            technical="9 - Never Been Done Before",
            dependency="9 - Major Effort",
            sub_k_sc="9 - Small Business Sole Source Dependence / Larger Sub-K Content",
            mr="9 - No MR",
            strategic="9 - Critical",
            strategic_importance="",
            program_type="",
            solution_type="",
            sole_source="",
            l3harris_role="",
            strategic_beachhead="",
            opportunity_type="",
        ),
        dict(
            proj_description="TATProposal",
            project_type="Proposal",
            is_active=True,
            is_active_locked=False,
            last_edited_by="Unknown",
            pa_number="0004",
            opportunity_id="0004",
            segment="SAS",
            sector="Electronic Warfare",
            division="Defensive Solutions",
            irad_current_fy_cost=None,
            annual_oi_annual_gross_margin_in_millions=None,
            annual_revenue_in_millions=10,
            contract_type="",
            proposal_contract_type="9 - Fixed Price",
            customer="",
            schedule="",
            technical="",
            dependency="",
            sub_k_sc="",
            mr="",
            strategic="",
            strategic_importance="1 - Very Low",
            program_type="9 - Development",
            solution_type="9 - End-to-end",
            sole_source="9 - Yes",
            l3harris_role="9 - Prime, Partnership, JV",
            strategic_beachhead="9 - Yes",
            opportunity_type="9 - Follow On / ECP",
        ),
        dict(
            proj_description="TATVariable",
            project_type="Pgm",
            is_active=True,
            is_active_locked=False,
            last_edited_by="Unknown",
            pa_number="0003",
            opportunity_id="000X",
            segment="SAS",
            sector="Electronic Warfare",
            division="Defensive Solutions",
            irad_current_fy_cost=None,
            annual_oi_annual_gross_margin_in_millions=10,
            annual_revenue_in_millions=10,
            contract_type="9 - Fixed Price (or IRAD)",
            proposal_contract_type="",
            customer="9 - Very Difficult",
            schedule="9 - No Slack",
            technical="9 - Never Been Done Before",
            dependency="9 - Major Effort",
            sub_k_sc="9 - Small Business Sole Source Dependence / Larger Sub-K Content",
            mr="9 - No MR",
            strategic="9 - Critical",
            strategic_importance="",
            program_type="",
            solution_type="",
            sole_source="",
            l3harris_role="",
            strategic_beachhead="",
            opportunity_type="",
        ),
    ]

    for project in projects:

        LOGGER.info(
            "Creating/updating dummy project with PA number=(%s)...",
            project["pa_number"],
        )

        try:
            # Create dummy project or reset it if already exists.
            with transaction.atomic():
                ProjectTable.objects.update_or_create(
                    pa_number=project["pa_number"],
                    defaults={
                        "proj_description": project["proj_description"],
                        "project_type": project["project_type"],
                        "is_active": project["is_active"],
                        "is_active_locked": project["is_active_locked"],
                        "pa_number": project["pa_number"],
                        "last_edited_by": project["last_edited_by"],
                        "opportunity_id": project["opportunity_id"],
                        "segment": project["segment"],
                        "sector": project["sector"],
                        "division": project["division"],
                        "irad_current_fy_cost": project["irad_current_fy_cost"],
                        "annual_oi_annual_gross_margin_in_millions": project[
                            "annual_oi_annual_gross_margin_in_millions"
                        ],
                        "annual_revenue_in_millions": project[
                            "annual_revenue_in_millions"
                        ],
                        "contract_type": project["contract_type"],
                        "proposal_contract_type": project["proposal_contract_type"],
                        "customer": project["customer"],
                        "schedule": project["schedule"],
                        "technical": project["technical"],
                        "dependency": project["dependency"],
                        "sub_k_sc": project["sub_k_sc"],
                        "mr": project["mr"],
                        "strategic": project["strategic"],
                        "strategic_importance": project["strategic_importance"],
                        "program_type": project["program_type"],
                        "solution_type": project["solution_type"],
                        "sole_source": project["sole_source"],
                        "l3harris_role": project["l3harris_role"],
                        "strategic_beachhead": project["strategic_beachhead"],
                        "opportunity_type": project["opportunity_type"],
                    },
                )

            LOGGER.info(
                "Created/updated dummy project with PA number=(%s).",
                project["pa_number"],
            )

        except Exception as exc:
            LOGGER.error(
                "Failed to create/update dummy project with PA number=(%s): %s",
                project["pa_number"],
                exc,
            )


def run():
    """
    Initiate creation/update of dummy projects to help
    faciliate automated testing.
    """

    create_update_dummy_projects()
