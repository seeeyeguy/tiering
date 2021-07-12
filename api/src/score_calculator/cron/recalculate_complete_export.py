from score_calculator.utils.export import export_complete_project_table_plus_people
from tiering import settings


def run():
    """ Re-run the export script. This will overwrite the previous file """
    """ Don't run the export script if in development mode to hopefully lower
        CPU utilization on production servers. """
    if settings.MODE == "prod":
        export_complete_project_table_plus_people()
