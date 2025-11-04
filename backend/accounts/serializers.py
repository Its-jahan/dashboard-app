from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import serializers

from .models import Clinic


class ClinicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Clinic
        fields = (
            "name",
            "postal_code",
            "street_name",
            "street_number",
            "city",
            "kvk",
            "agb_personal",
            "agb_practice",
            "domain",
        )
        extra_kwargs = {
            "domain": {"required": False, "allow_null": True, "allow_blank": True},
        }


class RegistrationSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=55)
    email = serializers.EmailField()
    phone_number = serializers.CharField(max_length=15)
    password = serializers.CharField(write_only=True, min_length=8)
    role = serializers.CharField(max_length=22)
    clinic = ClinicSerializer()

    def validate_role(self, value: str) -> str:
        user_model = get_user_model()
        valid_choices = {choice[0] for choice in user_model.ROLE_CHOICES}
        if value not in valid_choices:
            raise serializers.ValidationError("Invalid role provided.")
        return value

    def create(self, validated_data):
        user_model = get_user_model()
        clinic_data = validated_data.pop("clinic")

        with transaction.atomic():
            clinic = Clinic.objects.create(**clinic_data)

            user = user_model.objects.create_user(
                email=validated_data["email"],
                password=validated_data["password"],
                name=validated_data["full_name"],
                phone_number=validated_data["phone_number"],
                role=validated_data["role"],
                postal_code=clinic.postal_code,
            )

        return {"user": user, "clinic": clinic}


class RegistrationResponseSerializer(serializers.Serializer):
    user_id = serializers.UUIDField()
    clinic_id = serializers.IntegerField()

    @classmethod
    def build_response(cls, user, clinic):
        serializer = cls(
            data={
                "user_id": user.id,
                "clinic_id": clinic.id,
            }
        )
        serializer.is_valid(raise_exception=True)
        return serializer.data
