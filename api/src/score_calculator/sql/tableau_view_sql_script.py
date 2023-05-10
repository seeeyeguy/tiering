import logging

from pathlib import Path
from django.db import connection, transaction, IntegrityError, DatabaseError

LOGGER = logging.getLogger(__name__)

TABLEAU_SQL_FILE_PATH = str(Path(__file__).resolve().parent) + "/tableau_main_view.sql"
ENTERPRISE_SQL_FILE_PATH = "tiering/sql/tableau_enterprise_tiering_view.sql"


def run():
    """
    Script to create/update the Tableau Tiering and Enterprise Tiering database views.
    """
    try:

        # Open the SQL file and get the query
        tiering_sql_file = open(TABLEAU_SQL_FILE_PATH, "r")
        enterprise_sql_file = open(ENTERPRISE_SQL_FILE_PATH, "r")

        TABLEAU_TIERING_VIEW_SQL_QUERY = tiering_sql_file.read()
        TABLEAU_ENTERPRISE_VIEW_SQL_QUERY = enterprise_sql_file.read()

        with transaction.atomic():

            cursor = connection.cursor()

            # Create/update the Tableau Tiering view
            cursor.execute(TABLEAU_TIERING_VIEW_SQL_QUERY)
            cursor.execute(TABLEAU_ENTERPRISE_VIEW_SQL_QUERY)

            # Fetch from the view to verify that it exists.
            cursor.execute("SELECT PA_ID FROM tiering_all_columns_static_view")
            tiering_fetch_results = cursor.fetchall()

            cursor.execute("SELECT ETR_NUMBER FROM tiering_enterprise_view")
            enterprise_fetch_results = cursor.fetchall()

            if not tiering_fetch_results or not enterprise_fetch_results:
                raise DatabaseError(
                    "The Tableau Tiering views were not created/updated."
                )

        LOGGER.info("Tableau Tiering views were succesfully create/updated.")

    except (IntegrityError, DatabaseError, Exception) as exc:
        LOGGER.info(
            """
                    An error ocurred while creating/updating
                    the tiering tableau views: %s""",
            exc,
        )
