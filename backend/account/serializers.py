from rest_framework import serializers
from .models import User, Role, Permission
from django.contrib.auth.password_validation import validate_password

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    role = serializers.CharField(required=True)
    first_name = serializers.CharField(required=True)
    last_name = serializers.CharField(required=True)
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        fields = ('email', 'password', 'role', 'first_name', 'last_name')

    def validate(self, attrs):
        try:
            role = Role.objects.get(name=attrs['role'])
        except Role.DoesNotExist:
            raise serializers.ValidationError({"role": "Invalid role."})
        attrs['role'] = role  # store the actual Role object for create()
        return attrs

    def create(self, validated_data):
        role = validated_data.pop('role')  # now a Role instance
        user = User.objects.create(
            email=validated_data['email'],
            first_name=validated_data['first_name'],
            last_name=validated_data['last_name'],
            role=role
        )
        user.set_password(validated_data['password'])
        user.save()
        return user
    
class UserLoginSerializer(serializers.Serializer):
    email = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True)
    is_verified = serializers.BooleanField(read_only=True)
    first_name = serializers.CharField(read_only=True)
    last_name = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = ['email', 'role', 'is_verified', 'first_name', 'last_name']


    def validate(self, data):
        email = data.get('email')
        password = data.get('password')
        if not email:
            raise serializers.ValidationError("Email or userName required")
        
        user=None
        try:
            if email:
                user = User.objects.get(email=email)
                if not user.is_verified:
                    raise serializers.ValidationError("User is not verified")
            
        except User.DoesNotExist:
            raise serializers.ValidationError("User not found")
        
        if not user.check_password(password):
            raise serializers.ValidationError("Invalid credentials")

        data['user'] = user
        return data
    
class PermissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Permission
        fields = ['id', 'codename', 'name']

class RoleSerializer(serializers.ModelSerializer):
    permissions = PermissionSerializer(many=True, read_only=True)

    class Meta:
        model = Role
        fields = ['id', 'name', 'description', 'permissions']

class RoleCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = ['name', 'description']

