import logging

from score_calculator.models.ProjectTable import ProjectTable

LOGGER = logging.getLogger(__name__)


def update_override_tier(mapping_pa_number, etr_tier):
    """
    Function to update the override tier of a program with matching PA Number with
    etr tier if it exists in Tiering.
    """

    # Get program in Tiering with same PA Number as ETR PA mapping.
    tiering_program_with_pa = ProjectTable.objects.get(
        pa_number=mapping_pa_number, project_type="Pgm"
    )

    tiering_program_with_pa.override_tier = etr_tier
    tiering_program_with_pa.set_final_tier()
    tiering_program_with_pa.save_without_date_update()
