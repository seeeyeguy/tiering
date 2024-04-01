"""Tiering URL Configuration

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

from django.contrib import admin
from django.urls import path, include

from tiering import views

urlpatterns = [
    path("admin/", admin.site.urls),
    path("tiering/v1/get_mode", views.get_mode, name="get_mode"),
    path(
        "tiering/v1/get_enterprise_record",
        views.get_enterprise_record,
        name="get_enterprise_record",
    ),
    path(
        "tiering/v1/delete_enterprise_record",
        views.delete_enterprise_record,
        name="delete_enterprise_record",
    ),
    path(
        "tiering/v1/search_enterprise_records",
        views.search_enterprise_records,
        name="search_enterprise_records",
    ),
    path("tiering/v1/get_etr_id", views.get_etr_id, name="get_etr_id"),
    path(
        "tiering/v1/validate_partial_etr",
        views.validate_partial_etr,
        name="validate_partial_etr",
    ),
    path(
        "tiering/v1/validate_duplicate_etr_pa_mapping",
        views.validate_duplicate_etr_pa_mapping,
        name="validate_duplicate_etr_pa_mapping",
    ),
    path("tiering/v1/save_enterprise", views.save_enterprise, name="save_enterprise"),
    path(
        "tiering/v1/get_etr_pa_mappings",
        views.get_etr_pa_mappings,
        name="get_etr_pa_mappings",
    ),
    path(
        "tiering/v1/upsert_etr_pa_mapping",
        views.upsert_etr_pa_mapping,
        name="upsert_etr_pa_mapping",
    ),
    path(
        "tiering/v1/enterprise/pmeo/contract-value/<int:etr_id>",
        views.get_etr_contract_value_from_pmeo,
        name="get_etr_contract_value_from_pmeo",
    ),
    path(
        "tiering/v1/check_if_program_in_tiering",
        views.check_if_program_in_tiering,
        name="check_if_program_in_tiering",
    ),
    path("tiering/v1/get_conn_status", views.get_conn_status, name="get_conn_status"),
    path(
        "tiering/v1/get_pim_ingest_stats",
        views.get_pim_ingest_stats,
        name="get_pim_ingest_stats",
    ),
    path("tiering/v1/get_pim_filters", views.get_pim_filters, name="get_pim_filters"),
    path(
        "tiering/v1/get_use_pim_filters",
        views.get_use_pim_filters,
        name="get_use_pim_filters",
    ),
    path(
        "tiering/v1/get_crm_mapping_export",
        views.get_crm_mapping_export,
        name="get_crm_mapping_export",
    ),
    path(
        "tiering/v1/get_crm_mappings", views.get_crm_mappings, name="get_crm_mappings"
    ),
    path(
        "tiering/v1/get_pmeo_mappings",
        views.get_pmeo_mappings,
        name="get_pmeo_mappings",
    ),
    path("tiering/v1/get_org_data", views.get_org_data, name="get_org_data"),
    path(
        "tiering/v1/validate_duplicate_pim_filter",
        views.validate_duplicate_pim_filter,
        name="validate_duplicate_pim_filter",
    ),
    path(
        "tiering/v1/validate_duplicate_crm_mapping",
        views.validate_duplicate_crm_mapping,
        name="validate_duplicate_crm_mapping",
    ),
    path(
        "tiering/v1/validate_duplicate_pmeo_mapping",
        views.validate_duplicate_pmeo_mapping,
        name="validate_duplicate_pmeo_mapping",
    ),
    path(
        "tiering/v1/validate_duplicate_org_data",
        views.validate_duplicate_org_data,
        name="validate_duplicate_org_data",
    ),
    path(
        "tiering/v1/get_unmapped_crm_divisions",
        views.get_unmapped_crm_divisions,
        name="get_unmapped_crm_divisions",
    ),
    path(
        "tiering/v1/validate_crm_mappings",
        views.validate_crm_mappings,
        name="validate_crm_mappings",
    ),
    path(
        "tiering/v1/update_crm_mappings",
        views.update_crm_mappings,
        name="update_crm_mappings",
    ),
    path(
        "tiering/v1/get_email_settings",
        views.get_email_settings,
        name="get_email_settings",
    ),
    path(
        "tiering/v1/update_email_setting",
        views.update_email_setting,
        name="update_email_setting",
    ),
    path(
        "tiering/v1/clear_email_queue",
        views.clear_email_queue,
        name="clear_email_queue",
    ),
    path(
        "tiering/v1/upsert_pim_filter",
        views.upsert_pim_filter,
        name="upsert_pim_filter",
    ),
    path(
        "tiering/v1/update_use_pim_filter",
        views.update_use_pim_filter,
        name="update_use_pim_filter",
    ),
    path(
        "tiering/v1/upsert_crm_mapping",
        views.upsert_crm_mapping,
        name="upsert_crm_mapping",
    ),
    path(
        "tiering/v1/upsert_pmeo_mapping",
        views.upsert_pmeo_mapping,
        name="upsert_pmeo_mapping",
    ),
    path("tiering/v1/upsert_org_data", views.upsert_org_data, name="upsert_org_data"),
    path("score_calculator/", include("score_calculator.urls")),
    path("dsa_auth/", include("dsa_auth.urls")),
    path("tiering", views.redirect_to_site, name="tiering_login"),
    path("oidc/", include("mozilla_django_oidc.urls")),
]
