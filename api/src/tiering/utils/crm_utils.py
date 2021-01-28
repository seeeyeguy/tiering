import logging
from tiering.models.crm import CRM

LOGGER = logging.getLogger(__name__)

CONTRACT_TYPES = {
    "T&M": "1 - T&M",
    "CP": "5 - Cost Plus",
    "FF": "9 - Fixed Price"
}
COMPETITION_TYPES = {
    "Sole Source": "9 - Yes",
    "Competitive": "0 - No"
}
BUSINESS_ARRANGEMENTS = {
    "Sub Contractor": "0 - Sub",
    "Prime Contractor": "9 - Prime"
}
BUSINESS_TYPES = {
    "Commercial": "1 - Commercial",
    "Domestic": "5 - Domestic",
    "International": "9 - International"
}
SECTORS = {
    "IC": "Intel & Cyber",
    "EW": "Electronic Warfare",
    "MA": "Mission Avionics",
    "SG": "Space Superiority & Geo Spatial"
}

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
        for k, v in CONTRACT_TYPES.items():
            if k in contract_type:
                return v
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
    Tiering project prime vs sub field text.

    Return:
    String containing Tiering project prime vs sub text,
    determined by the contents of the crm business arrangement field.
    """
    if busineess_arrangement:
        if busineess_arrangement in list(BUSINESS_ARRANGEMENTS.keys()):
            return BUSINESS_ARRANGEMENTS[busineess_arrangement]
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
            return BUSINESS_TYPES["International"]
        if commercial_govt and (
            "domestic" in place_of_performance.lower() or
            "classified" in place_of_performance.lower()
        ):
            if "commercial" in commercial_govt.lower():
                return BUSINESS_TYPES["Commercial"]
            return BUSINESS_TYPES["Domestic"]
    return None

def get_crm_sector(business_area: str):
    """
    Given a crm business area field, return Tiering project sector
    text.

    Return:
    String containing the Tiering project sector sector found in the
    crm business area field.
    """
    if business_area:
        business_area_split = business_area.split("/")
        if len(business_area_split) == 3:
            sector = business_area_split[1]
            if sector in list(SECTORS.keys()):
                return SECTORS[sector]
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
    business_type = None

    try:
        if crm_id.strip():
            crm_entry = CRM.objects.filter(opportunity_id=crm_id)[0]

        # If CRM entry exists extract target fields
        if crm_entry:
            competition_type = get_crm_competition_type(crm_entry.competition_type)
            contract_type = get_crm_contract_type(crm_entry.contract_type)
            business_arrangement = get_crm_business_arrangement(
                crm_entry.business_arrange
            )
            business_type = get_crm_business_type(
                crm_entry.place_of_performance,
                crm_entry.commercial_govt
            )
            sector = get_crm_sector(crm_entry.business_area)
            opportunity_name = crm_entry.opportunity_name
            if crm_entry.estimated_value:
                # Dividing by 1 million because this will be in a field
                # where it states the proposed value is in 'millions'
                estimated_value = crm_entry.estimated_value/1000000

    except CRM.DoesNotExist:
        LOGGER.error("CRM Object with that CRM ID does not exist")
    except Exception as error:
        LOGGER.error("The following error occurred when importing CRM data: %s", error)

    result["estimated_value"] = estimated_value
    result["competition_type"] = competition_type
    result["contract_type"] = contract_type
    result["prime_vs_sub"] = business_arrangement
    result["sector"] = sector
    result["opportunity_name"] = opportunity_name
    result["business_type"] = business_type

    print("Result {}".format(result))

    return result
