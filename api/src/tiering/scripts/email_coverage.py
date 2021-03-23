import pandas as pd

from score_calculator.models.ProjectTable import ProjectTable
from tiering.models.pmeomdwh import PMEOMDWHMapping as PMM
from tiering.utils.pmeo_utils import get_pmeo_fields
from tiering.utils.email_utils import get_email_addresses_from_name


def get_diff(old, new):
    """ Given two numbers, return a string in format '+/- diff' """
    if new > old:
        return "+%2d" % (new - old)
    if old > new:
        return "-%2d" % (old - new)
    return "---"


def run():
    """ Generate coverage map of current Tiering DB for Program/Contract Managers """
    # Get all unique PAs
    pas = ProjectTable.objects.values_list("pa_number", flat=True).distinct()

    coverage_map = []

    cm_hits = 0
    pm_hits = 0
    fm_hits = 0

    cmpe_hits = 0
    pmpe_hits = 0
    fmpe_hits = 0

    total = 0

    for pa in pas:
        pmeo_data = get_pmeo_fields(pa)
        cm_emails = get_email_addresses_from_name(pmeo_data["contract_manager"])
        pm_emails = get_email_addresses_from_name(pmeo_data["project_manager"])
        fm_emails = get_email_addresses_from_name(pmeo_data["finance_manager"])

        try:
            pmeo_entry = PMM.objects.get(project_id=pa)

            contract_manager_email = pmeo_entry.contract_manager_email
            project_manager_email = pmeo_entry.project_manager_email
            finance_manager_email = pmeo_entry.finance_manager_email
        except PMM.DoesNotExist:
            contract_manager_email = ""
            project_manager_email = ""
            finance_manager_email = ""

        coverage_map.append(
            {
                "pa": pa,
                "contract_manager": pmeo_data["contract_manager"],
                "contract_manager_emails": cm_emails,
                "pmeo_contract_manager_emails": contract_manager_email,
                "program_manager": pmeo_data["project_manager"],
                "program_manager_emails": pm_emails,
                "pmeo_program_manager_emails": project_manager_email,
                "finance_manager": pmeo_data["finance_manager"],
                "finance_manager_emails": fm_emails,
                "pmeo_finance_manager_emails": finance_manager_email,
            }
        )

        total += 1

        if cm_emails:
            cm_hits += 1

        if pm_emails:
            pm_hits += 1

        if fm_emails:
            fm_hits += 1

        if contract_manager_email:
            cmpe_hits += 1

        if project_manager_email:
            pmpe_hits += 1

        if finance_manager_email:
            fmpe_hits += 1

        if total == 1:
            print("# Proc'd  PM Email Hit Rate,  FM Email Hit Rate,  CM Email Hit Rate")
        if total % 25 == 0:
            print(
                "%5d\t%4d --> %4d (%s), %4d --> %4d (%s), %4d --> %4d (%s)"
                % (
                    total,
                    cm_hits,
                    cmpe_hits,
                    get_diff(cm_hits, cmpe_hits),
                    fm_hits,
                    fmpe_hits,
                    get_diff(fm_hits, fmpe_hits),
                    pm_hits,
                    pmpe_hits,
                    get_diff(pm_hits, pmpe_hits),
                )
            )

            # print(
            #   (
            #      f"Processed {total} PAs, \t# CM Emails = "
            #      "{cm_hits}-> # CMP Emails = {cmpe_hits}, "
            #      "\t# PM Emails = {pm_hits} -> # PMP Emails"
            #      " = {pmpe_hits}, \t# FM Emails = {fm_hits}"
            #      " -> # FMP Emails = {fmpe_hits}"
            #   )
            # )

    pdf = pd.DataFrame(coverage_map)

    pdf = pdf[
        [
            "pa",
            "contract_manager",
            "contract_manager_emails",
            "pmeo_contract_manager_emails",
            "program_manager",
            "program_manager_emails",
            "pmeo_program_manager_emails",
            "finance_manager",
            "finance_manager_emails",
            "pmeo_finance_manager_emails",
        ]
    ]

    pdf.to_csv("tiering_emails_coverage.csv", index=False)

    print(f"Total # rows: {total}")
    print(f"Hits (CM): {cm_hits} ({100.0 * (cm_hits/total)})")
    print(f"Hits (PM): {pm_hits} ({100.0 * (pm_hits/total)})")
    print(f"Hits (FM): {fm_hits} ({100.0 * (fm_hits/total)})")
