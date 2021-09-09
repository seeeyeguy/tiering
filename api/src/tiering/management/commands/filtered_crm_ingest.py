from django.core.management.base import BaseCommand, CommandError

from tiering.cron.CRMIngest import run_crm_ingest

class Command(BaseCommand):
    """ Custom command to pass parameters to CRM ingest.
        Custom ingest is invoked with this command (items in brackets are optional):
        docker-compose exec api python manage.py filtered_crm_ingest [
            --sectors <space_separate_list_of_sector_names>
            --divisions <space_separated_list_of_division_names>
            --start-date <date_str_formatted_YYYY-MM-DD>
        ] """

    def add_arguments(self, parser):
        """ Define arguments for command. """

        parser.add_argument("--sectors", nargs="+", type=str)
        parser.add_argument("--divisions", nargs="+", type=str)
        parser.add_argument("--start-date", type=str)
        parser.add_argument("--manual", action="store_true", help="manual ingest")

    def handle(self, *args, **options):
        """ Process parameters and invoke CRM ingest command. """
        sectors, divisions = [], []
        start_date_str = ""
        use_start_date = False

        if options["sectors"]:
            sectors = options["sectors"]
        if options["divisions"]:
            divisions = options["divisions"]
        if options["start_date"]:
            start_date_str = options["start_date"]
            use_start_date = True
        print(f"Options: {options}")

        run_crm_ingest(sectors, divisions, start_date_str, use_start_date)
