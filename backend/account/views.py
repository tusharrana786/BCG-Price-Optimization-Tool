# For simplicity, all views are in this file.
# In a larger project, these would be split into a views/ package by domain.

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken
from rest_framework_simplejwt.settings import api_settings
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from django.core.mail import send_mail
from django.conf import settings
from django.contrib.auth import get_user_model
from .serializers import RegisterSerializer, UserLoginSerializer, RoleCreateSerializer, RoleSerializer, PermissionSerializer
from constants import FRONTEND_URL
import jwt
from utils.response import api_response
from .models import Role, Permission
from .permission import HasPermission
from .authentication import JWTAuthenticationFromCookie
from rest_framework.permissions import IsAuthenticated

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        token = AccessToken.for_user(user)
        token['email'] = user.email
        token.set_exp(lifetime=settings.SIMPLE_JWT['EMAIL_TOKEN_LIFETIME'])

        frontend_url = f"{FRONTEND_URL}/verify-user?token={str(token)}"

        subject = "Verify your email"
        message = f"Click the link to verify your email:\n{frontend_url}"
        send_mail(
            subject,
            message,
            settings.EMAIL_HOST_USER,
            [user.email],
            fail_silently=False,
        )

        return api_response(
            success=True,
            message="User registered successfully. Please verify your email to activate your account.",
            status_code=status.HTTP_201_CREATED,
            data={"email": user.email}
        )


class VerifyEmailView(APIView):
    def post(self, request):
        token = request.headers.get("Authorization")
        if not token:
            return api_response(False, "Invalid or missing Authorization header", status.HTTP_400_BAD_REQUEST)

        try:
            payload = jwt.decode(
                token,
                api_settings.SIGNING_KEY,
                algorithms=[api_settings.ALGORITHM]
            )
            email = payload.get("email")
            if not email:
                return api_response(False, "Token missing email field", status.HTTP_400_BAD_REQUEST)

            try:
                user = User.objects.get(email=email)
            except User.DoesNotExist:
                return api_response(False, "User not found", status.HTTP_404_NOT_FOUND)

            user.is_verified = True
            user.save()

            return api_response(True, "Email verified successfully", status.HTTP_200_OK)

        except (InvalidToken, TokenError, jwt.ExpiredSignatureError):
            return api_response(False, "Invalid or expired token", status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    def post(self, request):
        serializer = UserLoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            refresh = RefreshToken.for_user(user)

            data = {
                'user_id': user.id,
                'email': user.email,
                'role': user.role_id
            }
            response = api_response(True, "Login successful", status.HTTP_200_OK, data)

            response.set_cookie(
                key='access_token',
                value=str(refresh.access_token),
                httponly=True,
                secure=True,
                samesite='Lax',
                max_age=60 * 60,
            )

            response.set_cookie(
                key='refresh_token',
                value=str(refresh),
                httponly=True,
                secure=True,
                samesite='Lax',
                max_age=7 * 24 * 60 * 60,
            )
            return response

        return api_response(False, "Invalid credentials", status.HTTP_400_BAD_REQUEST, serializer.errors)


class LogoutView(APIView):
    def post(self, request):
        response = api_response(True, "Logged out successfully", status.HTTP_200_OK)
        response.delete_cookie('access_token')
        response.delete_cookie('refresh_token')
        return response


class RefreshTokenView(APIView):
    def post(self, request):
        refresh_token = request.COOKIES.get("refresh_token")
        if not refresh_token:
            return api_response(False, "Refresh token missing", status.HTTP_401_UNAUTHORIZED)

        try:
            refresh = RefreshToken(refresh_token)
            new_access_token = str(refresh.access_token)

            response = api_response(True, "Access token refreshed", status.HTTP_200_OK)
            response.set_cookie(
                key='access_token',
                value=new_access_token,
                httponly=True,
                secure=True,
                samesite='Lax',
                max_age=60 * 60,  # 1 hour
            )
            return response

        except (TokenError, InvalidToken):
            return api_response(False, "Invalid or expired refresh token", status.HTTP_401_UNAUTHORIZED)
        
class RoleCreateView(APIView):
    authentication_classes = [JWTAuthenticationFromCookie]
    permission_classes = [IsAuthenticated, HasPermission]
    required_permission = 'ROLE_CREATE'

    def post(self, request):
        serializer = RoleCreateSerializer(data=request.data)
        if serializer.is_valid():
            role = serializer.save()
            return api_response(
                success=True,
                message="Role created",
                status_code=status.HTTP_201_CREATED,
                data={"role": RoleSerializer(role).data}
            )
        return api_response(
            success=False,
            message="Invalid data",
            status_code=status.HTTP_400_BAD_REQUEST,
            data=serializer.errors
        )


class RoleDeleteView(APIView):
    authentication_classes = [JWTAuthenticationFromCookie]
    permission_classes = [IsAuthenticated, HasPermission]
    required_permission = 'ROLE_DELETE'

    def delete(self, request, role_id):
        try:
            role = Role.objects.get(id=role_id)
            role.delete()
            return api_response(
                success=True,
                message="Role deleted",
                status_code=status.HTTP_204_NO_CONTENT,
            )
        except Role.DoesNotExist:
            return api_response(
                success=False,
                message="Role not found",
                status_code=status.HTTP_404_NOT_FOUND,
            )


class AddPermissionToRoleView(APIView):
    authentication_classes = [JWTAuthenticationFromCookie]
    permission_classes = [IsAuthenticated, HasPermission]
    required_permission = 'PERMISSION_ADD'

    def post(self, request, role_id):
        perm_codename = request.data.get("codename")
        perm_name = request.data.get("name") 
        
        if not perm_codename:
            return api_response(
                success=False,
                message="Permission codename required",
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        try:
            role = Role.objects.get(id=role_id)
        except Role.DoesNotExist:
            return api_response(
                success=False,
                message="Role not found",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        permission, created = Permission.objects.get_or_create(
            codename=perm_codename,
            defaults={"name": perm_name or perm_codename}
        )

        role.permissions.add(permission)
        role.save()

        msg = "Permission created and added to role" if created else "Permission added to role"
        return api_response(
            success=True,
            message=msg,
            status_code=status.HTTP_200_OK,
            data={"role": RoleSerializer(role).data}
        )


        


class RemovePermissionFromRoleView(APIView):
    authentication_classes = [JWTAuthenticationFromCookie]
    permission_classes = [IsAuthenticated, HasPermission]
    required_permission = 'PERMISSION_REMOVE'

    def post(self, request, role_id):
        perm_codename = request.data.get("codename")
        if not perm_codename:
            return api_response(
                success=False,
                message="Permission codename required",
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        try:
            role = Role.objects.get(id=role_id)
        except Role.DoesNotExist:
            return api_response(
                success=False,
                message="Role not found",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        try:
            permission = Permission.objects.get(codename=perm_codename)
        except Permission.DoesNotExist:
            return api_response(
                success=False,
                message="Permission not found",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        role.permissions.remove(permission)
        role.save()
        return api_response(
            success=True,
            message="Permission removed from role",
            status_code=status.HTTP_200_OK,
            data={"role": RoleSerializer(role).data}
        )