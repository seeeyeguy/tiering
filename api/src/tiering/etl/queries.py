import logging
from functools import lru_cache
from pathlib import Path

from django.core.cache import cache

from score_calculator.models.ProjectTable import SOURCE_FDW
from sqlalchemy import text
from tiering.etl.connections import fdw_connection, gcs_connection

logger = logging.getLogger(__name__)


# Directory containing SQL files.
SQL_DIR = Path(__file__).parent.parent / "sql"

# Cache settings.
CACHE_TTL_SECONDS = 60 * 15
CACHE_KEY_PREFIX = "QUERY:"


@lru_cache(maxsize=32)
def load_query(name: str) -> str:
    """
    Load SQL query from file.
        Accepts:
            * name (str): Query name (filename without .sql extension).
        Returns:
            * (str): SQL string.
    """
    file_path = SQL_DIR / f"{name}.sql"
    if not file_path.exists():
        raise FileNotFoundError(f"SQL file not found: {file_path}")
    return file_path.read_text().strip()


def execute_query(source: str, query_name: str) -> list:
    """Execute query on a data source."""

    # Caching was included for testing purposes to avoid
    # recreating connections, re-querying and waiting but can be removed.
    cached = cache.get(CACHE_KEY_PREFIX + query_name)
    if cached is not None:
        logger.info("Fetched %d records from cache.", len(cached))
        return cached

    query = load_query(query_name)
    connection = fdw_connection if source == SOURCE_FDW else gcs_connection
    with connection() as conn:
        logger.info("Fetching records from %s...", source)
        result = conn.execute(text(query))
        data = [dict(row) for row in result.mappings().all()]
        logger.info("Fetched %d records from %s.", len(data), source)

    cache.set(CACHE_KEY_PREFIX + query_name, data, CACHE_TTL_SECONDS)
    return data
