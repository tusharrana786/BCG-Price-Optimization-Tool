from rest_framework import serializers
from .models import Product
import uuid

class ProductSerializer(serializers.ModelSerializer):
    product_id = serializers.UUIDField(read_only=True)

    class Meta:
        model = Product
        fields = [
            'id',
            'product_id',
            'name',
            'description',
            'cost_price',
            'selling_price',
            'category',
            'stock_available',
            'units_sold',
            'customer_rating',
        ]
    
    def create(self, validated_data):
        validated_data['product_id'] = str(uuid.uuid4())
        return super().create(validated_data)

class DemandForecastRequestSerializer(serializers.Serializer):
    ids = serializers.ListField(
        child=serializers.CharField(max_length=50),
        allow_empty=False,
    )

class ProductListRequestSerializer(serializers.Serializer):
    page = serializers.IntegerField(required=False, default=1, min_value=1)
    limit = serializers.IntegerField(required=False, default=30, min_value=1, max_value=100)
    category = serializers.CharField(required=False, allow_blank=True)
    search = serializers.CharField(required=False, allow_blank=True)
