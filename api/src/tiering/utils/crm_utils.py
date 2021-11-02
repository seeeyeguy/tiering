import logging
from tiering.models.crm import CRM
from tiering.models.CRMTieringMapping import CRMTieringMapping

LOGGER = logging.getLogger(__name__)

ONE_MAPPING = 1

IGNORED_CONTRACT_TYPES = [
    "Letter",
    "Multiple",
    "Other Contract Type",
    "Rental Agreement",
    "TBD",
]

<<<<<<< 5938b87362547dddfbca2641729e7aa3782f204a
CONTRACT_TYPES = {
    "1 - FPLOE, T&M": [
        "CRADA",
        "FPLOE",
        "FPLOE-Fixed Price Level of Effort",
        "Grant",
        "IDIQ",
        "T&M",
        "T&M-Time and Materials",
    ],
    "3 - CPLOE": ["CPAFLOE", "CPFFLOE"],
    "5 - Cost Plus": [
        "Cost No Fee",
        "Cost Plus Fixed Fee (CPFF)",
        "CP",
        "CP Other",
        "CP Other-Cost Plus Other",
        "CPAF",
        "CPAF-Cost Plus Award Fee",
        "CPFF",
        "CPFF-Cost Plus Fixed Fee",
        "CPIF",
        "CPIF/AF",
        "CPIF-Cost Plus Incentive Fee",
        "CR-Cost Reimbursable",
        "CS-Cost Sharing",
        "Purchase Order/Task Order",
    ],
    "9 - Fixed Price": [
        "FFP",
        "FFP-Firm Fixed Price",
        "FP (Other)",
        "FPAF",
        "FPAF-Fixed Price Award Fee",
        "FP-DEV",
        "FPIF",
        "FPIF-Fixed Price Incentive Fee",
        "PO",
    ],
}
COMPETITION_TYPES = {"0 - No": "N", "9 - Yes": "Y"}
BUSINESS_ARRANGEMENTS = {
    "1 - Supplier": ["Supplier", "Commercial"],
    "3 - Subcontractor to L3H": [
        "Subcontractor",
        "Sub Contractor",
        "Subcontractor - L3Harris Intersegment",
        "Sub Contractor - L3Harris Intersegment",
        "Sub Contractor - Harris Intersegment",
    ],
    "5 - Subcontract, Sub Prime": ["Subcontract", "Sub Contract", "Sub Prime"],
    "9 - Prime, Partnership, JV": ["Prime", "Partnership", "Joint Venture"],
}
=======
# No longer used, to be removed
>>>>>>> Added current CRM fields to excel file and changed getters to use the excel file.
BUSINESS_TYPES = {
    "Domestic_Govt": "1 - Domestic Government",
    "Commercial": "3 - Domestic Commercial",
    "International": "5 - International Commercial",
    "International_Govt": "9 - International Government",
}
<<<<<<< 5938b87362547dddfbca2641729e7aa3782f204a
SECTORS = {
    "IC": "Intel & Cyber",
    "EW": "Electronic Warfare",
    "Avionics": "Mission Avionics",
    "Space": "Space Systems",
    "SSGeo": "Space Superiority & Geo Spatial",
}

AWARD_TYPES = {
    "0 - New Work / Recompete": ["New", "Recompete"],
    "9 - Follow On / ECP": ["ECP", "ECP (Solicited)", "ECP (Unsolicited)", "Follow-On"],
}

=======
>>>>>>> Added current CRM fields to excel file and changed getters to use the excel file.

def get_email_from_name(name: str):
    """ Sometimes CRM will have hundreds to thousands of
        records with the same owner, and some but not all
        records will have an email attached to that name.

        Given some name, this function checks if any record
        in CRM has an email for said name. """

    all_emails_for_name = list(
        CRM.objects.filter(owner_name=name)
        .exclude(owner_email__isnull=True)
        .values_list("owner_email", flat=True)
        .distinct()
    )

    if all_emails_for_name:
        # At least one real email (hopefully)
        if len(all_emails_for_name) > 1:
            LOGGER.warning(
                "Multiple emails found for name %s in CRM (%s)",
                name,
                all_emails_for_name,
            )

        return all_emails_for_name

    # No emails! Unfortunate.
    return None


def get_crm_contract_type(contract_type: str):
    """
    Given a crm contract type, return
    the Tiering project contract type text.

    Return:
    String containing Tiering project the contract type text,
    determined by the contents of the crm contract type
    type field.
    """
    if contract_type:

        # Verify if the contract type should be ignored
        if contract_type in IGNORED_CONTRACT_TYPES:
            return None
        crm_tier_mapping = CRMTieringMapping.objects.filter(
            crm_field="Contract Type",
            crm_value=contract_type,
        )
        # Verify mapping exists and that there is only one mapping
        if crm_tier_mapping and len(crm_tier_mapping) == ONE_MAPPING:
            crm_tier_mapping = crm_tier_mapping[0]
            if crm_tier_mapping.tiering_ui_value:
                return crm_tier_mapping.tiering_ui_value
    return None


def get_crm_competition_type(competition_type: str):
    """
    Given a crm competition type field, return
    the Tiering project competition type text.

    Return:
    String containing the Tiering project competition type text,
    determined by the contents of the crm competition
    type field.
    """
    if competition_type:
<<<<<<< 5938b87362547dddfbca2641729e7aa3782f204a
        for k, v in COMPETITION_TYPES.items():
            if competition_type == v:
                return k
=======
        crm_tier_mapping = CRMTieringMapping.objects.filter(
            crm_field="Competition Type",
            crm_value=competition_type,
        )
        # Verify mapping exists and that there is only one mapping
        if crm_tier_mapping and len(crm_tier_mapping) == ONE_MAPPING:
            crm_tier_mapping = crm_tier_mapping[0]
            if crm_tier_mapping.tiering_ui_value:
                return crm_tier_mapping.tiering_ui_value
>>>>>>> Added current CRM fields to excel file and changed getters to use the excel file.
    return None


def get_crm_business_arrangement(business_arrangement: str):
    """
    Given a crm business arrangement field, return
    Tiering project l3harris role field text.

    Return:
    String containing Tiering l3harris role text,
    determined by the contents of the crm business arrangement field.
    """
    if business_arrangement:
        crm_tier_mapping = CRMTieringMapping.objects.filter(
            crm_field="Business Arrangement",
            crm_value=business_arrangement,
        )
        # Verify mapping exists and that there is only one mapping
        if crm_tier_mapping and len(crm_tier_mapping) == ONE_MAPPING:
            crm_tier_mapping = crm_tier_mapping[0]
            if crm_tier_mapping.tiering_ui_value:
                return crm_tier_mapping.tiering_ui_value
    return None

# No longer used, to be removed
def get_crm_business_type(place_of_performance: str, commercial_govt: str):
    """
    Given a crm place of performance and commercial govt
    fields, return the Tiering project business type text.

    Return:
    String containing the Tiering project business type text
    determined by the contents of the crm place of performance
    and commercial govt fields given.
    """
    if place_of_performance:
        if "international" in place_of_performance.lower():
            if "commercial" in commercial_govt.lower():
                return BUSINESS_TYPES["International"]
            return BUSINESS_TYPES["International_Govt"]
        if commercial_govt and (
            "domestic" in place_of_performance.lower()
            or "classified" in place_of_performance.lower()
        ):
            if "commercial" in commercial_govt.lower():
                return BUSINESS_TYPES["Commercial"]
            return BUSINESS_TYPES["Domestic_Govt"]
    return None


def get_crm_sector(business_area: str):
    """
    Given a crm business area field, return Tiering project sector
    text.

    Return:
    String containing the Tiering project sector found in the
    crm business area field.
    """
    if business_area:
        business_area_split = business_area.split("/")
        if len(business_area_split) == 3:
            sector = business_area_split[1]
            crm_tier_mapping = CRMTieringMapping.objects.filter(
                crm_field="Sector",
                crm_value=sector,
            )
            # Verify mapping exists and that there is only one mapping
            if crm_tier_mapping and len(crm_tier_mapping) == ONE_MAPPING:
                crm_tier_mapping = crm_tier_mapping[0]
                if crm_tier_mapping.tiering_ui_value:
                    return crm_tier_mapping.tiering_ui_value
    return None


def get_crm_division(business_area: str):
    """
    Given a crm business area field, return Tiering project division
    text. This only works if Division values are unique (i.e., two
    different Sectors in CRM can't use the same Division value). If this
    changes, please rewrite this function.

    Return:
    String containing the Tiering project division found in the crm
    business area field.
    """
    if business_area:
        crm_tier_mapping = CRMTieringMapping.objects.filter(
            crm_field="Division", crm_value=business_area
        )
        # Verify mapping exists and that there is only one mapping
        if crm_tier_mapping and len(crm_tier_mapping) == ONE_MAPPING:
            crm_tier_mapping = crm_tier_mapping[0]
<<<<<<< 5938b87362547dddfbca2641729e7aa3782f204a
            if (
                crm_tier_mapping.tiering_ui_value is not None
                and crm_tier_mapping.tiering_ui_value != ""
            ):
=======
            if crm_tier_mapping.tiering_ui_value:
>>>>>>> Added current CRM fields to excel file and changed getters to use the excel file.
                return crm_tier_mapping.tiering_ui_value
    return None


def get_crm_opportunity_type(award_type_name: str):
    """
    Given a crm award type, return the associated opportunity type.

    Return:
    String corresponding to the Tiering opportunity type for the
    provided award type.
    """
    if award_type_name:
        crm_tier_mapping = CRMTieringMapping.objects.filter(
            crm_field="Award Type",
            crm_value=award_type_name,
        )
        # Verify mapping exists and that there is only one mapping
        if crm_tier_mapping and len(crm_tier_mapping) == ONE_MAPPING:
            crm_tier_mapping = crm_tier_mapping[0]
            if crm_tier_mapping.tiering_ui_value:
                return crm_tier_mapping.tiering_ui_value
    return None


def get_crm_data(crm_id: str):
    """
    Given a crm id, return crm data associated with it

    Return:
    Dictionary containing available crm data on
    project with the associated crm_id.
    """

    result = dict()

    # Set initial variables
    estimated_value = None
    competition_type = None
    contract_type = None
    business_arrangement = None
    sector = None
    crm_entry = None
    opportunity_name = None
    opportunity_type = None
    owner_name = None
    owner_email = None

    try:
        if crm_id.strip():
            crm_entry = (
                CRM.objects.filter(opportunity_id=crm_id)
                .order_by("modified_date")
                .last()
            )

        # If CRM entry exists extract target fields
        if crm_entry:
            competition_type = get_crm_competition_type(crm_entry.competition_type)
            contract_type = get_crm_contract_type(crm_entry.contract_type)
            business_arrangement = get_crm_business_arrangement(
                crm_entry.business_arrange
            )
            sector = get_crm_sector(crm_entry.business_area)
            opportunity_name = crm_entry.opportunity_name
            opportunity_type = get_crm_opportunity_type(crm_entry.opportunity_type)
            if crm_entry.estimated_value:
                # Dividing by 1 million because this will be in a field
                # where it states the proposed value is in 'millions'
                estimated_value = crm_entry.estimated_value / 1000000
            owner_name = crm_entry.owner_name
            owner_email = crm_entry.owner_email
            if not owner_email:
                owner_email = get_email_from_name(owner_name)

    except CRM.DoesNotExist:
        LOGGER.error("CRM Object with that CRM ID does not exist")
    except Exception as error:
        LOGGER.error("The following error occurred when importing CRM data: %s", error)

    result["estimated_value"] = estimated_value
    result["competition_type"] = competition_type
    result["contract_type"] = contract_type
    result["l3harris_role"] = business_arrangement
    result["sector"] = sector
    result["opportunity_name"] = opportunity_name
    result["opportunity_type"] = opportunity_type
    result["owner_name"] = owner_name
    result["owner_email"] = owner_email

    LOGGER.info("Result %s", str(result))

    return result


def get_crm_records_in_range(start_date, end_date):
    """
    Given a start date and end date, return the most recent CRM
    records in that date range.

    Return:
    List of CRM objects within the desired date range.
    """
    # Get all CRM records in the date range
    crm_records_in_range = (
        CRM.objects.exclude(created_date__isnull=True)
        .filter(created_date__range=[start_date, end_date])
        .order_by("-created_date")
    )

    # CRM has many entries for the same opportunity id, so we have
    # to do some de-duplication
    unique_crm_ids = crm_records_in_range.values_list(
        "opportunity_id", flat=True
    ).distinct()

    crm_records = []
    for crm_id in unique_crm_ids:
        # Get the most recent CRM record for the crm_id being evaluated
        crm_record = crm_records_in_range.filter(opportunity_id=crm_id).first()
        crm_records.append(crm_record)

    return crm_records
