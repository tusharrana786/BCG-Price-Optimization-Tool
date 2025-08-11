from rest_framework.permissions import BasePermission

class HasPermission(BasePermission):
    def has_permission(self, request, view):
        perm = getattr(view, 'required_permission', None)
        if not perm:
            return True
        return request.user.has_perm(perm)