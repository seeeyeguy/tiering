from score_calculator.models.ProjectTable import ProjectTable, SOURCE_USER_ENTERED
import json
from django.urls import reverse
import random
from coolname import generate_slug
from score_calculator.models.SummaryHelper import SummaryHelper
from tiering.utils.tabletools import get_unique
import score_calculator.utils.tiering_calculation as tiering_calculator

DROPDOWNS = {
    "contract_types": (get_unique(SummaryHelper, "contract_type")),
    "customers": (get_unique(SummaryHelper, "customer")),
    "schedules": (get_unique(SummaryHelper, "schedule")),
    "technicals": (get_unique(SummaryHelper, "technical")),
    "dependencies": (get_unique(SummaryHelper, "dependency")),
    "subkscs": (get_unique(SummaryHelper, "sub_k_suppply_chain")),
    "mrs": (get_unique(SummaryHelper, "management_reserve")),
    "strategics": (get_unique(SummaryHelper, "strategic")),
}


def random_args(NAME, PA):
    return {
        "proj_description": NAME,
        "irad_current_fy_cost": random.randint(0, 15),
        "annual_revenue_in_millions": random.randint(0, 15),
        "annual_oi_annual_gross_margin_in_millions": random.randint(0, 15),
        "project_type": random.choice(["Irad", "Pgm"]),
        "pa_number": PA,
        "sector": random.choice(
            [
                "Electronic Warfare",
                "Intel & Cyber",
                "Mission Avionics",
                "Space Superiority & Geo Spatial",
                "Space Systems",
            ]
        ),
        "segment": random.choice(["SAS"]),
        "division": random.choice(
            [
                "Geospatial",
                "Defensive Solutions",
                "Exp Payloads",
                "F35 Avionics",
                "Imaging Systems",
                "Intelligence and Cyber International",
                "ISR North",
                "ISR North & SSG",
                "ISR South",
                "Military Displays",
                "Mission Avionics",
                "Mission Solutions",
                "MS/DS",
                "PNT & OCX",
                "Proprietary",
                "Robotics",
                "Release Sys & Antenna Prod",
                "Space Antenna & Structs",
                "Space Domain Awareness",
                "Sensor & Applied Defense Solutions",
                "Sonar & Command Sys",
                "Space Control",
                "Space Domain Awareness",
                "Spectral Solutions",
                "SSA",
                "SSA/ADS",
                "SSG",
                "Strategic Missions",
                "Surveillance Solutions",
                "Tactical Missions",
                "Telemetry & RF Products (San Diego)",
                "Telemetry & RF Products (Bristol PA)",
                "Trenchant",
                "Weapons Release",
            ]
        ),
        "contract_type": random.choice(DROPDOWNS["contract_types"]),
        "customer": random.choice(DROPDOWNS["customers"]),
        "schedule": random.choice(DROPDOWNS["schedules"]),
        "technical": random.choice(DROPDOWNS["technicals"]),
        "dependency": random.choice(DROPDOWNS["dependencies"]),
        "sub_k_sc": random.choice(DROPDOWNS["subkscs"]),
        "mr": random.choice(DROPDOWNS["mrs"]),
        "strategic": random.choice(DROPDOWNS["strategics"]),
        "is_active": random.choice([True, False]),
        "is_active_locked": False,
        "last_edited_by": generate_slug(2).replace("-", ".").title() + "@L3Harris.com",
    }


def gen_random_project():
    NAME = generate_slug(3).replace("-", " ").title()
    PA = (
        generate_slug(4)
        .replace("-", "")
        .upper()
        .replace("I", "1")
        .replace("Z", "2")
        .replace("E", "3")
        .replace("A", "4")
        .replace("S", "5")
        .replace("G", "6")
        .replace("L", "7")
        .replace("H", "8")
        .replace("P", "9")
        .replace("O", "0")
    )[0:4]

    args = random_args(NAME, PA)
    project = ProjectTable(**args)
    ret = tiering_calculator.calculate_tiering(project, save=True, save_as_new=True)

    for i in range(0, random.randint(3, 10)):
        args = random_args(NAME, PA)
        args["id"] = ret["id"]
        project = ProjectTable(**args)

        tiering_calculator.calculate_tiering(project, save=True, save_as_new=False)


def run():
    for i in range(0, 100):
        gen_random_project()
