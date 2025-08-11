from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.tokens import AccessToken
from django.contrib.auth import get_user_model
from .models import User

class JWTAuthenticationFromCookie(BaseAuthentication):
    def authenticate(self, request):
        token = request.COOKIES.get('access_token')
        if not token:
            print("idhar se hoi gya")
            raise AuthenticationFailed('Unauthorized user') 

        try:
            access_token = AccessToken(token)
            user = User.objects.get(id=access_token['user_id'])
        except Exception:
            print("idhar se hi aya hai error")
            raise AuthenticationFailed('Invalid or expired token')

        return (user, None)