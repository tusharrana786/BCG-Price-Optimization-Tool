from rest_framework.views import exception_handler as drf_exception_handler
from .response import api_response
from rest_framework.exceptions import NotAuthenticated, AuthenticationFailed
from rest_framework import status

def custom_exception_handler(exc, context):
    response = drf_exception_handler(exc, context)

    if isinstance(exc, (AuthenticationFailed, NotAuthenticated)):
        return api_response(
            success=False,
            message=str(exc.detail) if hasattr(exc, 'detail') else "Authentication failed",
            status_code=status.HTTP_401_UNAUTHORIZED,
            data={}
        )

    if response is not None:
        return api_response(
            success=False,
            message="Validation failed" if response.status_code == 400 else "An error occurred",
            status_code=response.status_code,
            data=response.data,
        )

    return api_response(
        success=False,
        message="Internal server error",
        status_code=500,
        data={"error": str(exc)},
    )

