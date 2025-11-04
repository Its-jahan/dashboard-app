import uuid

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class Clinic(models.Model):
    name = models.CharField(max_length=100)
    postal_code = models.CharField(max_length=10, unique=True, verbose_name="Postal Code")
    street_name = models.CharField(max_length=50, verbose_name="Street Name")
    street_number = models.CharField(max_length=50, verbose_name="Street Number")
    city = models.CharField(max_length=50, verbose_name="City")
    kvk = models.CharField(max_length=50, verbose_name="KVK")
    agb_personal = models.CharField(max_length=50, verbose_name="AGB Personal")
    agb_practice = models.CharField(max_length=50, verbose_name="AGB Practice")
    domain = models.CharField(max_length=60, null=True, blank=True, verbose_name="Domain")

    def __str__(self) -> str:
        return self.name


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, password, **extra_fields):
        if not email:
            raise ValueError("The email address must be set")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_admin", False)
        extra_fields.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra_fields)

    def create_superuser(self, email, password, **extra_fields):
        extra_fields.setdefault("is_admin", True)
        extra_fields.setdefault("is_superuser", True)

        if extra_fields.get("is_admin") is not True:
            raise ValueError("Superuser must have is_admin=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        return self._create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    LANGUAGE_CHOICES = [
        ("en", "English"),
        ("nl", "Dutch"),
    ]
    ROLE_CHOICES = [
        ("super-admin", "Super Admin"),
        ("dental-technician", "Dental Technician"),
        ("dentist", "Dentist"),
        ("dental-technician-emp", "Dental Technician Employee"),
        ("dental-technician-acc", "Dental Technician Accountant"),
        ("dentist-emp", "Dentist Employee"),
        ("dentist-acc", "Dentist Accountant"),
        ("user", "User"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=55, verbose_name="Name")
    email = models.EmailField(unique=True, verbose_name="Email")
    phone_number = models.CharField(max_length=15, unique=True, verbose_name="Phone Number")
    profile_picture = models.CharField(
        max_length=120, null=True, blank=True, verbose_name="Profile Picture"
    )
    street_name = models.CharField(
        max_length=75, null=True, blank=True, verbose_name="Street Name"
    )
    street_number = models.CharField(
        max_length=5, null=True, blank=True, verbose_name="Street Name"
    )
    postal_code = models.CharField(
        max_length=11, unique=True, null=True, blank=True, verbose_name="Postal Code"
    )
    city = models.CharField(max_length=50, null=True, blank=True, verbose_name="City")
    language = models.CharField(
        max_length=2,
        choices=LANGUAGE_CHOICES,
        default="en",
        verbose_name="Preferred Language",
    )
    role = models.CharField(max_length=22, choices=ROLE_CHOICES, verbose_name="Role")
    is_admin = models.BooleanField(default=False, verbose_name="Is Admin")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created At")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Updated At")

    def __str__(self) -> str:
        return self.email

    @property
    def is_staff(self) -> bool:
        return self.is_admin

    USERNAME_FIELD = "email"
    objects = UserManager()

    class Meta:
        verbose_name = "User"
        verbose_name_plural = "Users"
        ordering = ["-created_at"]
