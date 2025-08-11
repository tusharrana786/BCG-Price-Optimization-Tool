from django.urls import path
from .views import RegisterView, VerifyEmailView, LoginView, LogoutView, RefreshTokenView, RoleCreateView, RoleDeleteView, AddPermissionToRoleView, RemovePermissionFromRoleView

urlpatterns = [
    path('register/', RegisterView.as_view()),
    path('verify/', VerifyEmailView.as_view()),
    path('login/', LoginView.as_view()),
    path('logout/', LogoutView.as_view()),
    path('refresh/', RefreshTokenView.as_view()),
    path('roles/', RoleCreateView.as_view(), name='role-create'),
    path('roles/<int:role_id>/', RoleDeleteView.as_view(), name='role-delete'),
    path('roles/<int:role_id>/add-permission/', AddPermissionToRoleView.as_view()),
    path('roles/<int:role_id>/remove-permission/', RemovePermissionFromRoleView.as_view()),
]
