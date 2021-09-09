from django.core.management.base import BaseCommand

from tiering.cron.CRMIngest import run_crm_ingest

class Command(BaseCommand):
    """ Custom command to pass parameters to CRM ingest.
        Custom ingest is invoked with this command (items in brackets are optional):

        docker-compose exec api python manage.py filtered_crm_ingest [
            --sectors <space_separate_list_of_sector_names>
            --divisions <space_separated_list_of_division_names>
            --start-date <date_str_formatted_YYYY-MM-DD>
        ]

        Note: If an argument value has a space, encapsulate it in quotes.

        Example: Get CRM records created between Aug 30, 2021 to today that are
        in one of Sectors "Electronic Warfare" "Mission Avionics" and that
        are in one of Divisions "Defensive Solutions" "Military Displays"
        (command broken up over multiple lines):

        docker-compose exec api python manage.py filtered_crm_ingest
            --sectors "Electronic Warfare" "Mission Avionics"
            --divisions "Defensive Solutions" "Military Displays"
            --start-date 2021-08-30

        Show possible command configurations with this command:
        docker-compose exec api python manage.py filtered_crm_ingest --help
    """

    help = "Runs CRM ingest with specific constraints"

    def add_arguments(self, parser):
        """ Define arguments for command. """

        parser.add_argument(
            "--sectors",
            nargs="+",
            type=str,
            help="Sectors for which to ingest records (allow all if empty list)",
        )
        parser.add_argument(
            "--divisions",
            nargs="+",
            type=str,
            help="Divisions for which to ingest records (allow all if empty list)",
        )
        parser.add_argument(
            "--start-date",
            type=str,
            help="Date of form YYYY-MM-DD from which to begin ingesting records",
        )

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

        run_crm_ingest(sectors, divisions, start_date_str, use_start_date)
