import pandas as pd

from score_calculator.models.ProjectTable import ProjectTable
from tiering.utils.pmeo_utils import get_pmeo_fields
from tiering.utils.email_utils import (
    get_contract_manager_email_list,
    get_program_manager_email_list,
)


def run():
    """ Generate coverage map of current Tiering DB for Program/Contract Managers """
    # Get all unique PAs
    pas = ProjectTable.objects.values_list("pa_number", flat=True).distinct()

    coverage_map = []

    cm_hits = 0
    pm_hits = 0
    total = 0

    for pa in pas:
        pmeo_data = get_pmeo_fields(pa)
        cm_emails = get_contract_manager_email_list(pa)
        pm_emails = get_program_manager_email_list(pa)

        coverage_map.append(
            {
                "pa": pa,
                "contract_manager": pmeo_data["contract_manager"],
                "contract_manager_emails": cm_emails,
                "program_manager": pmeo_data["project_manager"],
                "program_manager_emails": pm_emails,
            }
        )

        total += 1

        if cm_emails:
            cm_hits += 1

        if pm_emails:
            pm_hits += 1

    pdf = pd.DataFrame(coverage_map)

    pdf = pdf[
        [
            "pa",
            "contract_manager",
            "contract_manager_emails",
            "program_manager",
            "program_manager_emails",
        ]
    ]

    pdf.to_csv("tiering_emails_coverage.csv", index=False)

    print(f"Total # rows: {total}")
    print(f"Hits (CM): {cm_hits} ({100.0 * (cm_hits/total)})")
    print(f"Hits (PM): {pm_hits} ({100.0 * (pm_hits/total)})")
