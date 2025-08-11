from rest_framework.response import Response

def api_response(success=True, message="", status_code=200, data=None):
    return Response({
        "success": success,
        "message": message,
        "status": status_code,
        "data": data
    }, status=status_code)