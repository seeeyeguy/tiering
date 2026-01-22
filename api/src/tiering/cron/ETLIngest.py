import logging

from tiering.etl.connections import test_connections
from tiering.etl.project_master_data_sync import ProgramSyncService

logger = logging.getLogger(__name__)


def run(*args):
    """
    Django script to run the Project Master Data Sync
    using FDW and GCS sources.

    Usage:
        * python manage.py runscript tiering.cron.ETLIngest
        * python manage.py runscript tiering.cron.ETLIngest --script-args dry_run
    """

    dry_run = "dry_run" in args

    if dry_run:
        logger.warning("DRY RUN MODE - No data will be written.")

    logger.info("Testing database connections...")
    conn_status = test_connections()
    if not conn_status["fdw"]:
        raise RuntimeError("Cannot connect to the FDW Oracle database.")
    logger.info("Database connections OK.")

    try:
        logger.info("Started project sync.")
        service = ProgramSyncService(dry_run=dry_run)
        count = service.sync_projects()
        logger.info("Project sync completed: %i projects synced.", count)
    except Exception as e:
        logger.exception("Project sync failed.")
        raise RuntimeError(f"Project sync failed: {e}") from e
