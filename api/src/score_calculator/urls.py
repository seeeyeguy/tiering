"""PMO URL Configuration

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/2.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.urls import path, include

from score_calculator import views
from tiering.utils.path_generator import path_generator

urlpatterns = [
    # Endpoints go here
    path_generator(
        "fetch_project_data", views.fetch_project_data, name="fetch_project_data"
    ),
    path_generator(
        "calculate_tiering", views.calculate_tiering, name="calculate_tiering"
    ),
    path_generator("save_tiering", views.save_tiering, name="save_tiering"),
    path_generator(
        "calculate_auto_tier", views.calculate_auto_tier, name="calculate_auto_tier"
    ),
    path_generator(
        "update_strategic_importance",
        views.update_strategic_importance,
        name="update_strategic_importance",
    ),
    path_generator(
        "validate_strategic_importance",
        views.validate_strategic_importance,
        name="validate_strategic_importance",
    ),
    path_generator(
        "fetch_project_strategic_importance",
        views.fetch_project_strategic_importance,
        name="fetch_project_strategic_importance",
    ),
    path_generator(
        "get_pursuit_priorities_export",
        views.get_pursuit_priorities_export,
        name="get_pursuit_priorities_export",
    ),
    path_generator(
        "get_missing_pm_export",
        views.get_missing_pm_export,
        name="get_missing_pm_export",
    ),
    path_generator("pmeo_data", views.pmeo_data, name="pmeo_data"),
    path_generator("crm_data", views.crm_data, name="crm_data"),
    path_generator("dropdown_options", views.get_dropdowns, name="dropdown_options"),
    path_generator(
        "proposal_dropdown_options",
        views.get_proposal_dropdowns,
        name="proposal_dropdown_options",
    ),
    path_generator(
        "validate_override", views.validate_override_password, name="validate_override"
    ),
    path_generator(
        "mark_project_inactive",
        views.mark_project_inactive,
        name="mark_project_inactive",
    ),
    path_generator(
        "fetch_revision_list", views.fetch_revision_list, name="fetch_revision_list"
    ),
    path_generator(
        "get_changed_in_daterange",
        views.get_changed_in_daterange,
        name="get_changed_in_daterange",
    ),
    path_generator("get_query_export", views.get_query_export, name="get_query_export"),
    path_generator("diff_versions", views.diff_versions, name="diff_versions"),
    path_generator("search_projects", views.search_projects, name="search_projects"),
    path_generator("search_email_log", views.search_email_log, name="search_email_log"),
    path_generator(
        "check_if_pa_active", views.check_if_pa_active, name="check_if_pa_active"
    ),
    path_generator(
        "check_if_crm_active", views.check_if_crm_active, name="check_if_crm_active"
    ),
    path_generator(
        "get_email_log_export", views.get_email_log_export, name="get_email_log_export"
    ),
    path_generator(
        "refresh_complete_tiering_table_report",
        views.refresh_complete_tiering_table_report,
        name="refresh_complete_tiering_table_report",
    ),
    path_generator(
        "get_complete_projects_export",
        views.export_complete_project_table_plus_people,
        name="get_complete_projects_export",
    ),
    path_generator(
        "export_enterprise_tiering_table",
        views.export_enterprise_tiering_table,
        name="export_enterprise_tiering_table",
    ),
    path_generator(
        "fetch_complete_tiering_table_report_timestamp",
        views.fetch_complete_tiering_table_report_timestamp,
        name="fetch_complete_tiering_table_report_timestamp",
    ),
    path_generator(
        "export_summarized_project_table",
        views.export_summarized_project_table,
        name="export_summarized_project_table",
    ),
    path_generator(
        "validate_partial_project",
        views.validate_partial_project,
        name="validate_partial_project",
    ),
    path_generator(
        "validate_partial_proposal_project",
        views.validate_partial_proposal_project,
        name="validate_partial_proposal_project",
    ),
    path_generator(
        "tier_override_import", views.tier_override_import, name="tier_override_import"
    ),
    path_generator(
        "validate_tier_override",
        views.validate_tier_override,
        name="validate_tier_override",
    ),
    path_generator("delete_project", views.delete_project, name="delete_project"),
    path_generator("fetch_project_id", views.fetch_project_id, name="fetch_project_id"),
    path_generator(
        "save_override_tier", views.save_override_tier, name="save_override_tier"
    ),
    path("django-rq/", include("django_rq.urls")),
]
