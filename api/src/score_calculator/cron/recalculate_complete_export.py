from score_calculator.utils.export import export_complete_project_table_plus_people
from tiering import settings


def run(*args):
    """
    Re-run the export script. This will overwrite the previous file
    Don't run the export script if in development mode to hopefully lower
    CPU utilization on production servers.
    Can manually run the script using the following command:
    docker-compose exec api python manage.py runscript
    score_calculator.cron.recalculate_complete_export --script-args manual_dev_export
    """

    if settings.MODE != "dev" or "manual_dev_export" in args:
        export_complete_project_table_plus_people()
    else:
        print(
            "Did not recalculate export because MODE is dev.",
            "Please add '--scripts-args manual_dev_export' to run manually.",
        )
