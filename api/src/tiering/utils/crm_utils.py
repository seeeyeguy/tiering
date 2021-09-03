import logging
from tiering.models.crm import CRM
from tiering.models.CRMTieringMapping import CRMTieringMapping

LOGGER = logging.getLogger(__name__)

IGNORED_CONTRACT_TYPES = [
    "Letter",
    "Multiple",
    "Other Contract Type",
    "Rental Agreement",
    "TBD,"
]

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
        "CPAFLOE",
        "CPAF-Cost Plus Award Fee",
        "CPFF",
        "CPFFLOE",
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
COMPETITION_TYPES = {
    "0 - No": [
        "Competitive",
        "To Be Determined",
        "IDIQ - Competitive",
        "Task/Delivery Order - Competitive",
    ],
    "9 - Yes": [
        "Sole Source",
        "IDIQ - Sole Source",
        "Task/Delivery Order - Sole Source"],
}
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
BUSINESS_TYPES = {
    "Domestic_Govt": "1 - Domestic Government",
    "Commercial": "3 - Domestic Commercial",
    "International": "5 - International Commercial",
    "International_Govt": "9 - International Government",
}
SECTORS = {
    "IC": "Intel & Cyber",
    "EW": "Electronic Warfare",
    "Avionics": "Mission Avionics",
    "Space": "Space Systems",
    "SSGeo": "Space Superiority & Geo Spatial",
}
# TODO: "ISR - TRF Systems" maps to "Telemetry & RF Products (San Diego)"
# and "Telemetry & RF Products (Bristol PA)" (can only pick one). ASK RUSSELL!
DIVISIONS = {
    "Mission Solutions (MS)": "Mission Solutions",
    "Electronic Defensive Solutions (EDS)": "Defensive Solutions",
    "Surveillance Solutions (SS)": "Surveillance Solutions",
    "Strategic Missions - Apollo": "Strategic Missions",
    "Tactical Missions - Tailored ISR": "Tactical Missions",
    "ICI - ASA": "Intelligence and Cyber International",
    "ICI - Trenchant": "Intelligence and Cyber International",
    "Tactical Missions - Special Comms": "Tactical Missions",
    "ICI - Micreo": "Intelligence and Cyber International",
    "ICI - TRL": "Intelligence and Cyber International",
    "ICI - APAC": "Intelligence and Cyber International",
    "Tactical Missions - Ground EW": "Tactical Missions",
    "Tactical Missions": "Tactical Missions",
    "ICI - Robotics": "Intelligence and Cyber International",
    "Tactical Missions - Cyber IO": "Tactical Missions",
    "ICI - EMEA": "Intelligence and Cyber International",
    "Strategic Missions - Genesis": "Strategic Missions",
    "Strategic Missions - Maritime": "Strategic Missions",
    "Strategic Missions - Nikey": "Strategic Missions",
    "F-35": "F-35 Avionics",
    "Military Displays": "Military Displays",
    "Military Avionics": "Military Avionics",
    " - Antenna Products": "Release Sys & Antenna Prod",
    "SDA - Space Systems and Ranges": "Space Domain Awareness",
    "SDA - Advanced Defense Solutions": "Space Domain Awareness",
    "GEO - Commercial": "Geospatial",
    "Space Control": "Space Control",
    "GEO - IPSA": "Geospatial",
    "GEO - GEOINT Systems": "Geospatial",
    "ISR - Mission Solutions": "Mission Solutions",
    "ISR - Antennas": "Space Antenna & Structs",
    "Imaging - Government Systems": "Imaging Systems",
    "Imaging - Civil and Commercial Imaging": "Imaging Systems",
    "PNT": "PNT",
    "Imaging - SSG": "Imaging Systems",
    "ISR - Experimental Payloads": "Exp Payloads",
    "Imaging Systems": "Imaging Systems",
    "Spectral - Enterprise Ground": "Spectral Solutions",
    "Spectral Solutions": "Spectral Solutions",
    "Spectral - Environmental Sensors": "Spectral Solutions",
}

AWARD_TYPES = {
    "ECP": "9 - Follow On / ECP",
    "ECP (Solicited)": "9 - Follow On / ECP",
    "ECP (Unsolicited)": "9 - Follow On / ECP",
    "Follow-On": "9 - Follow On / ECP",
    "New": "0 - New Work / Recompete",
    "Recompete": "0 - New Work / Recompete",
}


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
    Given a crm competition contract type, return
    the Tiering project contract type text.

    Return:
    String containing Tiering project the contract type text,
    determined by the contents of the crm contract type
    type field.
    """
    if contract_type:

        # Verify if the contract type should be ignored
        for ignored_contract_type in IGNORED_CONTRACT_TYPES:
            if contract_type == ignored_contract_type:
                return None
        for k, v in CONTRACT_TYPES.items():
            for reserved_contract_type in v:
                if contract_type == reserved_contract_type:
                    return k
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
        if competition_type in list(COMPETITION_TYPES.keys()):
            return COMPETITION_TYPES[competition_type]
    return None


def get_crm_business_arrangement(busineess_arrangement: str):
    """
    Given a crm business arrangement field, return
    Tiering project l3harris role field text.

    Return:
    String containing Tiering l3harris role text,
    determined by the contents of the crm business arrangement field.
    """
    if busineess_arrangement:
        for k, v in BUSINESS_ARRANGEMENTS.items():
            for l3harris_role in v:
                if busineess_arrangement == l3harris_role:
                    return k
    return None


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
            if sector in list(SECTORS.keys()):
                return SECTORS[sector]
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
        # business_area_split = business_area.split("/")
        # if len(business_area_split) == 3:
        #     division = business_area_split[2]
            # if division in list(DIVISIONS.keys()):
            #     return DIVISIONS[division]
        crm_tier_mapping = CRMTieringMapping.objects.filter(
            crm_field="Division",
            crm_value=business_area,
        )
        if crm_tier_mapping and len(crm_tier_mapping) == 1:
            crm_tier_mapping = crm_tier_mapping[0]
            if (
                crm_tier_mapping.tiering_ui_value is not None \
                and crm_tier_mapping.tiering_ui_value != ""
            ):
                return crm_tier_mapping.tiering_ui_value
    return None


def get_crm_opportunity_type(award_type_name: str):
    """
    Given a crm award type, return the associated opportunity type.

    Return:
    String corresponding to the Tiering opportunity type for the
    provided award type.
    """
    if award_type_name in AWARD_TYPES:
        return AWARD_TYPES[award_type_name]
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
