from django.db import models
from django.contrib.auth.models import AbstractBaseUser


class Permission(models.Model):
    codename = models.CharField(max_length=100, unique=True)
    name = models.CharField(max_length=255)

    def __str__(self):
        return self.name


class Role(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    permissions = models.ManyToManyField(Permission, blank=True, related_name='roles')

    def __str__(self):
        return self.get_name_display()


class User(AbstractBaseUser):
    email = models.EmailField(unique=True)
    role = models.ForeignKey(Role, on_delete=models.SET_NULL, null=True, blank=True, related_name='users')
    first_name = models.CharField(max_length=150, default="Unknown")
    last_name = models.CharField(max_length=150, default="Unknown")
    is_verified = models.BooleanField(default=False)

    USERNAME_FIELD = 'email'

    def has_perm(self, perm_codename):
        if self.role and self.role.name == 'admin':
            return True
        return self.role and self.role.permissions.filter(codename=perm_codename).exists()

    def get_all_permissions(self):
        if not self.role:
            return set()
        perms = self.role.permissions.values_list('codename', flat=True).distinct()
        return set(perms)
