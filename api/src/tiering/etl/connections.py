import logging
from contextlib import contextmanager

from sqlalchemy import URL, create_engine, text

from tiering import settings

logger = logging.getLogger(__name__)


def get_oracle_engine(
    user: str, password: str, host: str, port: int, service_name: str
):
    """
    Create connection to an Oracle database.
    """

    url = URL.create(
        drivername="oracle+oracledb",
        username=user,
        password=password,
        host=host,
        port=port,
        query={"service_name": service_name},
    )
    return create_engine(url, echo=settings.DEBUG)


def get_mssql_engine(
    user: str, password: str, host: str, port: int, database_name: str
):
    """
    Create connection to a SQL Server database.
    """

    DRIVER = "ODBC Driver 17 for SQL Server"
    url = URL.create(
        drivername="mssql+pyodbc",
        username=user,
        password=password,
        host=host,
        port=port,
        database=database_name,
        query={
            "driver": DRIVER,
        },
    )
    return create_engine(url, echo=settings.DEBUG)


@contextmanager
def fdw_connection():
    """Context manager for FDW connections."""
    engine = get_oracle_engine(
        user=settings.FDW_USER,
        password=settings.FDW_PASSWORD,
        host=settings.FDW_HOST,
        port=settings.FDW_PORT,
        service_name=settings.FDW_NAME,
    )
    conn = engine.connect()
    try:
        yield conn
    finally:
        conn.close()
        engine.dispose()


@contextmanager
def gcs_connection():
    """Context manager for GCS connections."""
    engine = get_mssql_engine(
        user=settings.GCS_DW_USER,
        password=settings.GCS_DW_PASSWORD,
        host=settings.GCS_DW_HOST,
        port=settings.GCS_DW_PORT,
        database_name=settings.GCS_DW_DATABASE,
    )
    conn = engine.connect()
    try:
        yield conn
    finally:
        conn.close()
        engine.dispose()


@contextmanager
def tiering_connection():
    """Context manager for Tiering connections."""
    engine = get_mssql_engine(
        user=settings.TIERING_DB_USER,
        password=settings.TIERING_DB_PASSWORD,
        host=settings.TIERING_DB_HOST,
        port=settings.TIERING_DB_PORT,
        database_name=settings.TIERING_DB_NAME,
    )
    conn = engine.connect()
    try:
        yield conn
    finally:
        conn.close()
        engine.dispose()


def test_connections():
    """Test database connections."""
    results = {"fdw": False}
    try:
        with fdw_connection() as conn:
            conn.execute(text("SELECT 1 FROM DUAL"))
            results["fdw"] = True
            logger.info("FDW connection successful.")
    except Exception:
        logger.exception("FDW connection failed.")
    return results
