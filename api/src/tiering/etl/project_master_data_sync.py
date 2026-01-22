import logging
from datetime import date, datetime
from datetime import timezone as tz
from types import SimpleNamespace

import django
from django.db import transaction
import reversion

from score_calculator.models.ProjectTable import SOURCE_FDW, ProjectTable
from score_calculator.utils.tiering_calculation import calculate_auto_tier
from tiering.cron.PIMIngest import (
    entry_needs_to_be_excluded,
    populate_pim_filters,
    populate_use_pim_filters,
)
from tiering.etl.queries import execute_query
from tiering.models import IngestLog
from tiering.utils.pmeo_utils import get_mapped_value, load_tiering_mappings

django.setup()

logger = logging.getLogger(__name__)


class ProgramSyncService:
    """
    Service to synchronize project data into Tiering.

    Attributes:
        * dry_run (bool): If True, perform a dry run without actually syncing data.
    """

    def __init__(self, dry_run: bool = False):
        self.dry_run = dry_run

    def sync_projects(self) -> int:
        """Sync all projects into Tiering."""

        start_time = datetime.now()

        # Fetch projects from FDW.
        raw_projects = execute_query(SOURCE_FDW, "fetch_projects")

        # Load filters. These query the Tiering database to check what filters
        # have been enabled (populate_use_pim_filters) and what values is each
        # enabled filter defined to exclude from the ingest (populated_pim_filters).
        use_pim_filters = populate_use_pim_filters()
        pim_filters = populate_pim_filters()

        # Load the mappings to convert values from Segment, Sector, Division
        # and Contract Type to the to the format that should be presented
        # in the Tiering UI.
        tiering_mappings = load_tiering_mappings()

        # Create a list of pa_numbers and query the Tiering database to check
        # which fetched projects are already present (existing).
        pa_numbers = [r["project_id"] for r in raw_projects if r.get("project_id")]
        existing = {
            p.pa_number: p
            for p in ProjectTable.objects.filter(pa_number__in=pa_numbers)
        }

        to_create = []
        to_update = []
        skipped = 0

        logger.info("Preparing projects for ingestion...")
        for row in raw_projects:

            pa_number = row.get("project_id")
            if not pa_number:
                continue

            # We use SimpleNamespace here to make entries for each project
            # since the entry_needs_to_be_excluded function
            # expects objects of this form.
            entry = SimpleNamespace(
                project_id=row.get("project_id"),
                segment=row.get("segment"),
                sector=row.get("sector"),
                division=row.get("division"),
                contract_type=row.get("contract_type"),
            )
            # We're re-using the logic that the PIMIngest script
            # used to minimize rework. This could be changed/renamed
            # as needed in the future if we end up decommissioning everything
            # related to PIM although this works independently from PIM.
            if entry_needs_to_be_excluded(entry, pim_filters, use_pim_filters):
                skipped += 1
                continue

            # Adding timezone awareness to the date fields as done in
            # update_external_fields to avoid Django warnings from
            # flooding the console.
            start_date = row.get("ps_start_date")
            end_date = row.get("ps_end_date")
            if start_date and start_date.tzinfo is None:
                start_date = start_date.replace(tzinfo=tz.utc)
                end_date = end_date.replace(tzinfo=tz.utc)

            # This maps the FDW values to their corresponding name in the
            # Tiering database.
            data = {
                "proj_description": row.get("program_name"),
                "segment": get_mapped_value(
                    tiering_mappings, "Segment", row.get("segment")
                ),
                "sector": get_mapped_value(
                    tiering_mappings, "Sector", row.get("sector")
                ),
                "division": get_mapped_value(
                    tiering_mappings, "Division", row.get("division")
                ),
                "contract_type": get_mapped_value(
                    tiering_mappings, "Contract Type", row.get("contract_type")
                ),
                "mp": row.get("major_project"),
                "is_active": row.get("activeinactive") == "Active",
                "start_date": start_date,
                "end_date": end_date,
                "contract_number": row.get("ps_contract_number"),
                "business_unit": row.get("business"),
                "contract_value": row.get("cv"),
                "program_manager": row.get("program_manager"),
                "program_manager_email": row.get("program_manager_email"),
                "finance_manager": row.get("finance_manager"),
                "finance_manager_email": row.get("finance_manager_email"),
                "contracts_manager": row.get("contracts_manager"),
                "contracts_manager_email": row.get("contracts_manager_email"),
            }

            if pa_number in existing:
                project = existing[pa_number]
                for field, value in data.items():
                    setattr(project, field, value)
                project.last_edited_by = "FDW Automated Ingest"
            else:
                project = ProjectTable(
                    pa_number=pa_number,
                    project_type="Pgm",
                    original_source=SOURCE_FDW,
                    is_active_locked=False,
                    last_edited_by="FDW Automated Ingest",
                    **data,
                )

            project.auto_tier = calculate_auto_tier(
                project.contract_type,
                project.contract_value,
                project.start_date,
                project.end_date,
            )
            project.set_final_tier()

            (to_update if pa_number in existing else to_create).append(project)

        total_projects_to_sync = len(to_create) + len(to_update)
        logger.info(
            "Completed processing projects. %i projects are pending ingestion.",
            total_projects_to_sync,
        )
        if self.dry_run:
            return total_projects_to_sync

        with transaction.atomic(), reversion.create_revision():
            logger.info("Ingesting projects into Tiering...")

            created_objs = ProjectTable.objects.bulk_create(to_create)
            ProjectTable.objects.bulk_update(
                to_update,
                [
                    "proj_description",
                    "segment",
                    "sector",
                    "division",
                    "contract_type",
                    "mp",
                    "is_active",
                    "start_date",
                    "end_date",
                    "contract_number",
                    "business_unit",
                    "contract_value",
                    "program_manager",
                    "program_manager_email",
                    "finance_manager",
                    "finance_manager_email",
                    "contracts_manager",
                    "contracts_manager_email",
                    "auto_tier",
                    "final_tier",
                    "last_edited_by",
                    "last_edited_at",
                ],
            )

            # Create reversion for these synced records.
            for obj in created_objs + to_update:
                reversion.add_to_revision(obj)
            reversion.set_comment(
                (
                    f"Bulk sync: created {len(to_create)}, "
                    f"updated {len(to_update)} records."
                )
            )

            total_elapsed_time = (datetime.now() - start_time).total_seconds()
            logger.info(
                "Synced %d projects (%d new, %d skipped) in %f seconds.",
                total_projects_to_sync,
                len(to_create),
                skipped,
                total_elapsed_time,
            )

            # At this point PIMIngest would create a IngestLog record that includes
            # the date range of the programs that were ingested. Given that this
            # ingestion does not query programs ingested between a date range and
            # pulls all programs present in FDW at the point of this script running,
            # we can include the minimum date to which we want to include programs for
            # as the start date and the date the script was run as the end date.
            # The original initial start date for CRM ingest was Jan 1, 2021.
            IngestLog.objects.create(
                date_job_run=date.today(),
                ingest_start_date=datetime(2021, 1, 1),
                ingest_end_date=date.today(),
                ingested_row_count=total_projects_to_sync,
            )

        return total_projects_to_sync
