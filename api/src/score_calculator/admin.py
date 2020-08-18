from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from dsa_auth.models.User import User

admin.site.register(User, UserAdmin)
