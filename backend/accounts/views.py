from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import (
    RegistrationResponseSerializer,
    RegistrationSerializer,
)


class RegisterView(APIView):
    """Create a user account and the associated clinic profile."""

    authentication_classes: list = []
    permission_classes: list = []

    def post(self, request, *args, **kwargs):
        serializer = RegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        instances = serializer.save()

        response_data = RegistrationResponseSerializer.build_response(
            user=instances["user"], clinic=instances["clinic"]
        )

        return Response(response_data, status=status.HTTP_201_CREATED)
