import pandas_oracle.tools as pt
import pandas as pd
import cx_Oracle

from score_calculator.models.ProjectTable import ProjectTable


def run():
    conn = cx_Oracle.connect(
        "SVC_Datalake/Wx3BCdfJZ4v3Cek1BuLX@mlbuvcsp4.cs.myharris.net:1521/PSFINPRD"
    )

    cursor = conn.cursor()

    # PA_TO_EMPLID = pt.query_to_df(
    #     "SELECT PROJECT_ID, ACTIVITY_MANAGER FROM PS_PROJ_ACT_STATUS", conn
    # )

    # EMPLID_TO_EMAIL = pt.query_to_df("SELECT EMPLID, EMAILID FROM PSOPRDEFN", conn)

    TIERING_PAS = [
        x["pa_number"] for x in ProjectTable.objects.values("pa_number").distinct()
    ]

    n_pas = len(TIERING_PAS)
    n_pas_without_emplid = 0
    n_emplids_without_email = 0
    i = 0

    print("%5s | %15s | %10s | %10s" % ("#", "PA", "EMPL ID", "EMAIL"))
    print("---------------------------------------------------------------------")

    for pa in TIERING_PAS:
        i += 1

        res = cursor.execute(
            f"""
            SELECT PROJECT_ID, ACTIVITY_MANAGER 
            FROM PS_PROJ_ACT_STATUS 
            WHERE PROJECT_ID = :pa
            """,
            pa=pa,
        ).fetchall()

        if len(res) != 0:
            empl_id = res[0][1].strip()

            if not empl_id:
                n_pas_without_emplid += 1
                n_emplids_without_email += 1
                continue

            res_2 = cursor.execute(
                f"""
                SELECT EMPLID, EMAILID 
                FROM PSOPRDEFN 
                WHERE EMPLID = :empl_id
                """,
                empl_id=empl_id,
            ).fetchall()

            if len(res_2) != 0:
                email = res_2[0][1]
                print("%5d | %15s | %10s | %10s" % (i, pa, empl_id, email))
            else:
                print("%5d | %15s | %10s | " % (i, pa, empl_id))
                n_emplids_without_email += 1
        else:
            # print("%5d | %15s | %10s | " % (i, pa, ""))
            n_pas_without_emplid += 1
            n_emplids_without_email += 1

    print("---------------------------------------------------------------------")
    print("Number PAs: %d" % n_pas)
    print(
        "Number PAs without EmplID: %d (%.2f%%)"
        % (n_pas_without_emplid, 100 * n_pas_without_emplid / n_pas)
    )
    print(
        "Number PAs without Email: %d (%.2f%%)"
        % (n_emplids_without_email, 100 * n_emplids_without_email / n_pas)
    )
