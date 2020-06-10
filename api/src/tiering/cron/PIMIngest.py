from datetime import date
import json

from dateutil import parser
from django.db import transaction
from django_cron import CronJobBase, Schedule
import requests

from score_calculator.models.ProjectTable import ProjectTable, SOURCE_PIMT
from tiering.models.IngestLog import IngestLog


class MyCronJob(CronJobBase):
    RUN_EVERY_MINS = 60 * 24  # Once every day

    FIRST_EVER_DATE = parser.parse(
        "06/01/2020"
    )  # First date we care about PIM programs for
    VALID_SEGMENTS = ["SAS"]  # Segments we want data for
    REMOVE_PAS_STARTING_WITH = [
        "PD"
    ]  # Prefixes for PAs we want to filter out. Case insensitive.
    VALID_CONTRACT_TYPES = [
        x.lower() for x in ["CP", "CP Other", "CPFF", "FFP", "FP", "IRAD", "T&M"]
    ]  # Contract types we want to ingest PIM rows for. Case insensitive.

    # PIM endpoints
    PIM_DEPLOYMENT = "http://uspby1lnhdped02.gcsd.harris.com:3200"
    PIM_DATE_QUERY_URL = f"{PIM_DEPLOYMENT}/PIM/projects/date_modified_in_range"
    GET_PROJECT_NAME_URL_TEMPLATE = (
        f"{PIM_DEPLOYMENT}/PIM/project_ids/by_projectid/%s/project_name/"
    )

    # Other constants we need
    HEADERS = {"Content-Type": "application/json"}

    def get_next_date_range(self):
        # Get the last ingested date
        latest_ingest_end_date = (
            IngestLog.objects.latest("ingest_end_date").ingest_end_date
            or self.FIRST_EVER_DATE
        )

        today = date.today()

        # Return paramenters are expected to be two dates in
        # the order: start_date, end_date
        return (latest_ingest_end_date, today)

    def do(self):
        start_date, end_date = self.get_next_date_range()

        response = requests.post(
            self.PIM_DATE_QUERY_URL,
            headers=self.HEADERS,
            data=json.dumps(
                {
                    "start_date": start_date.strftime("%m/%d/%Y"),
                    "end_date": end_date.strftime("%m/%d/%Y"),
                }
            ),
        )

        results = json.loads(response.text)

        n = 0
        n_name_missing = 0
        n_in_tiering = 0
        projects = []
        n_new = 0

        count_by_segment = {}

        new_programs = []

        for result in results:
            project_name_req = requests.get(
                self.GET_PROJECT_NAME_URL_TEMPLATE % result["projectname_id"]
            )

            project_name = json.loads(project_name_req.text)

            try:
                if result["segment"] not in self.VALID_SEGMENTS:
                    continue

                for filter_out in self.REMOVE_PAS_STARTING_WITH:
                    if result["project_id"].lower().startswith(filter_out.lower()):
                        continue

                if result["contract_type"].lower() not in self.VALID_CONTRACT_TYPES:
                    continue

                n_new += 1

                result["project_name"] = project_name["ProjectName"]["project_name"]
                new_programs.append(result)

                if (
                    len(ProjectTable.objects.filter(pa_number=result["project_id"]))
                    == 0
                ):
                    n += 1
                    projects.append(
                        ProjectTable(
                            proj_description=result["project_name"],
                            pa_number=result["project_id"],
                            mp=result["major_project"],
                            segment=result["segment"],
                            sector=result["sector"],
                            division=result["division"],
                            original_source=SOURCE_PIMT,
                        )
                    )

                    if result["segment"] not in count_by_segment:
                        count_by_segment[result["segment"]] = 0

                    count_by_segment[result["segment"]] += 1

                else:
                    n_in_tiering += 1

            except KeyError:
                n_name_missing += 1

        # Insert new data in Atomic Transaction block-
        # If ingest partially fails we'd rather log it than have a
        # partial ingest marked as complete in the Ingest Logging table.
        with transaction.atomic():
            # Insert into Tiering Projects Table
            ProjectTable.objects.bulk_create(projects)
            # Insert into Ingest Logging Table
            IngestLog.objects.create(
                date_job_run=date.today(),
                ingest_start_date=start_date,
                ingest_end_date=end_date,
                ingested_row_count=len(projects),
            )

        # print(dates)
        # print(contract_types)

        # print("---------\n")

        # print("Saw %d projects over date range %s --> %s" % (n, START_DATE, END_DATE))
        # print(
        #     "Found %d new projects that could be added to Tiering (not yet in Tiering)"
        #     % (n_new)
        # )
        # print("Breakdown of quantity of programs by segment:")
        # pprint(count_by_segment)
        # print("Found %d projects whose PAs start with PD" % (n_pd))
        # print("Found %d projects that were already in Tiering" % (n_in_tiering))
        # print("Found %d projects that did not have names" % n_name_missing)
