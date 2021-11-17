import os
import logging
import pandas as pd

from tiering.settings import BASE_DIR
from tiering.models.CRMTieringMapping import CRMTieringMapping

LOGGER = logging.getLogger(__name__)

CRM_TIERING_MAPPING_EXCEL = os.path.join(
    BASE_DIR, "tiering/scripts/resources/crm_tiering_mapping.xlsx"
)

REQUIRED_SHEETS = [
    "Award Type",
    "Business Arrangement",
    "Contract Type",
    "Division",
    "Sector",
    "Sole Source",
]

REQUIRED_INPUT_COLUMNS = [
    "CRM Value",
    "Tiering UI Value",
]

"""
More documentation about the ingest of how CRM data affects data in Tiering
(frontend and backend) is described on the page linked here:

https://confluenceopen01.gs.myharris.net/display/DSA/Tiering+CRM+Data+Handling

The specific nature of CRM fields' connection to Tiering values (including mappings
ingested with this script) is described in the page linked below (link is split over
two lines):

https://confluenceopen01.gs.myharris.net/display/
    DSA/External+Data+Source+Mappings+for+Tiering+Application
"""


def run():
    """ Read contents of Excel with CRM-to-Tiering mapping values. Populate
        the CRMTieringMapping table with its contents. This will run on
        Tiering initialization. Devs expected to check for errors from this
        script during redeployment. """

    try:
        num_loaded = 0
        num_created = 0

        for sheet in REQUIRED_SHEETS:
            # Read contents
            mappings_pdf = pd.read_excel(
                CRM_TIERING_MAPPING_EXCEL,
                sheet_name=sheet,
            )

            # Check if required columns present in sheet
            for col in REQUIRED_INPUT_COLUMNS:
                if col not in mappings_pdf.columns:
                    raise Exception(
                        f"CRM Tiering Mapping Excel missing '{col}' column"
                    )

            # Check if null values are present in required columns.
            # Checking only required columns, get number of nulls per column,
            # then get sum of all columns' null counts.
            num_blanks = int(
                mappings_pdf[REQUIRED_INPUT_COLUMNS].isnull().sum().sum()
            )
            if num_blanks > 0:
                raise Exception(
                    f"{num_blanks} blank(s) in required columns, sheet '{sheet}'"
                )

            mappings = mappings_pdf.to_dict(orient="records")
            num_loaded += len(mappings)

            # Insert records into table
            for mapping in mappings:
                _, created = CRMTieringMapping.objects.get_or_create(
                    crm_field=sheet,
                    crm_value=mapping["CRM Value"],
                    tiering_ui_value=mapping["Tiering UI Value"],
                )
                if created:
                    num_created += 1

        LOGGER.info(
            "Loaded %s, Created %s CRM-to-Tiering mappings.",
            num_loaded,
            num_created,
        )

    except (KeyError, Exception) as exc:
        LOGGER.error("CRM Tiering Mapping Load FAILED: %s", exc)
