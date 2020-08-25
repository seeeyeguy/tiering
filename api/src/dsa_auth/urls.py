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
from django.contrib import admin
from django.urls import path, include

from tiering.utils.path_generator import path_generator
from dsa_auth import views

urlpatterns = [
    # Endpoints go here
    path_generator(
        "get_is_authenticated", views.get_is_authenticated, name="get_is_authenticated"
    ),
    path_generator("get_api_host", views.get_api_host, name="get_api_host"),
    path_generator("logout_user", views.logout_user, name="logout_user"),
    path_generator("get_is_admin", views.get_is_admin, name="get_is_admin"),
    path_generator("get_is_user", views.get_is_user, name="get_is_user"),
]

