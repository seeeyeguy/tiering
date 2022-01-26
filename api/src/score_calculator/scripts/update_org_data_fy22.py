"""
This script will update org values for active projects
to conform to the FY2022 Q1 re-org.

This updates user-provided Tiering org values where org
values differed from values typically observed in PMEO Metadata.

This script is only meant to be run one time.
"""

from score_calculator.models.ProjectTable import ProjectTable


PROJECT_TYPE_IRAD = "IRAD"
PROJECT_TYPE_PROGRAM = "Pgm"
PROJECT_TYPE_PROPOSAL = "Proposal"

# ORG_MAPPINGS is a list of mappings of org entities.
# Each mapping has an "old" and "new" element.
# The "old" element is a list of deprecated org entities.
# The "new" element is a single org entity.
# An org entity is a tuple with form (segment, sector, division)
# Projects with org values in the "old" list will have their
# org values updated to those of the "new" org entity.
ORG_MAPPINGS = [
    # Consolidating SSG sector within Space Systems sector
    {
        "old": [
            ("SAS", "Space Superiority & Geo Spatial", "Geospatial"),
            ("SAS", "Space Superiority & Geospatial", "Geospatial"),
            ("SAS", "Space Superiority & Geospatial", "Space Superiority"),
        ],
        "new": ("SAS", "Space Systems", "Space Superiority (Ground)"),
    },
    # "Release Sys & Antenna Prod" => "Release Systems & Antennas Products"
    {
        "old": [
            ("SAS", "Mission Avionics", "Release Sys & Antenna Prod"),
        ],
        "new": ("SAS", "Mission Avionics", "Release Systems & Antennas Products"),
    },
    # "Intelligence and Cyber International" => "Intel & Cyber International"
    {
        "old": [
            ("SAS", "Intel & Cyber", "Intelligence and Cyber International"),
        ],
        "new": ("SAS", "Intelligence & Cyber", "Intel & Cyber International"),
    },
    # "Intel & Cyber" => "Intelligence & Cyber"
    {
        "old": [
            ("SAS", "Intel & Cyber", "*"),
        ],
        "new": ("SAS", "Intelligence & Cyber", "*"),
    },
]


def update_deprecated_org_values():
    """Update deprecated segment, sector, division of active programs."""

    # Replace deprecated org values in Tiering projects.
    for org_map in ORG_MAPPINGS:

        num_ird_prog_updated = 0
        num_proposals_updated = 0
        new_segment, new_sector, new_division = org_map["new"]

        for old_segment, old_sector, old_division in org_map["old"]:

            # Update deprecated org values of active Tiering programs/IRADs.
            tiering_pgm_ird_old_org = ProjectTable.objects.filter(
                segment=old_segment,
                sector=old_sector,
                is_active=True,
                project_type__in=[PROJECT_TYPE_IRAD, PROJECT_TYPE_PROGRAM],
            )
            if old_division != "*":
                tiering_pgm_ird_old_org = tiering_pgm_ird_old_org.filter(
                    division=old_division,
                )
            print("\nProcessing %s programs/IRADs for deprecated %s/%s/%s" % (
                len(tiering_pgm_ird_old_org), old_segment, old_sector, old_division,
            ))

            for proj in tiering_pgm_ird_old_org:
                proj.segment = new_segment
                proj.sector = new_sector
                if old_division != "*":
                    proj.division = new_division

                # Use org values from PMEO Metadata instead if they're not null.
                proj.update_external_fields(save=True)

                # Determine if program/IRAD org values were ultimately changed.
                if (
                    proj.segment == new_segment
                    and proj.sector == new_sector
                    and (old_division == "*" or proj.division == new_division)
                ):
                    num_ird_prog_updated += 1

            # Update deprecated org values of active Tiering proposals.
            tiering_proposals_old_org = ProjectTable.objects.filter(
                segment=old_segment,
                sector=old_sector,
                is_active=True,
                project_type=PROJECT_TYPE_PROPOSAL,
            )
            if old_division != "*":
                tiering_proposals_old_org = tiering_proposals_old_org.filter(
                    division=old_division,
                )
            print("Processing %s proposals for deprecated %s/%s/%s" % (
                len(tiering_pgm_ird_old_org), old_segment, old_sector, old_division,
            ))

            for proj in tiering_proposals_old_org:
                proj.segment = new_segment
                proj.sector = new_sector
                if old_division != "*":
                    proj.division = new_division

                # Use org values from CRM instead if they're not null.
                proj.update_external_fields(save=True)

                # Determine if proposal org values were ultimately changed.
                if (
                    proj.segment == new_segment
                    and proj.sector == new_sector
                    and (old_division == "*" or proj.division == new_division)
                ):
                    num_proposals_updated += 1

        # Print change statistics.
        print("\nResults:")
        print(
            "Programs/IRADs changed to %s / %s / %s: %s" % (
                new_segment,
                new_sector,
                new_division,
                num_ird_prog_updated,
            )
        )
        print(
            "Proposals changed to %s / %s / %s: %s" % (
                new_segment,
                new_sector,
                new_division,
                num_proposals_updated,
            )
        )

def run():
    """Invokes logic to deprecated user-provided org values of active projects."""

    update_deprecated_org_values()
