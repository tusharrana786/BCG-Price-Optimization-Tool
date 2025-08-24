from rest_framework import viewsets, status
from .models import Product
from .serializers import ProductSerializer
from utils.response import api_response
from rest_framework.views import APIView
from .serializers import DemandForecastRequestSerializer, ProductListRequestSerializer
from .utils import mock_demand_forecast, mock_price_optimization, cache_invalidate
from django.db.models import Q
from account.authentication import JWTAuthenticationFromCookie
from rest_framework.permissions import IsAuthenticated
from account.permission import HasPermission
from django.core.cache import cache

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    authentication_classes = [JWTAuthenticationFromCookie]
    permission_classes = [IsAuthenticated, HasPermission]
    required_permission = 'PRODUCT_CRUD'

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return api_response(True, "Products retrieved successfully", status.HTTP_200_OK, serializer.data)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return api_response(True, "Product retrieved successfully", status.HTTP_200_OK, serializer.data)

    @cache_invalidate("product_list")
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return api_response(True, "Product created successfully", status.HTTP_201_CREATED, serializer.data)

    @cache_invalidate("product_list")
    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return api_response(True, "Product updated successfully", status.HTTP_200_OK, serializer.data)

    @cache_invalidate("product_list")
    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        product_id = instance.product_id
        self.perform_destroy(instance)
        return api_response(True, "Product deleted successfully", status.HTTP_200_OK, {"product_id": product_id})




class UpdateDemandForecastView(APIView):
    authentication_classes = [JWTAuthenticationFromCookie]
    permission_classes = [IsAuthenticated, HasPermission]
    required_permission = 'DEMAND_FORECAST'

    def post(self, request):
        serializer = DemandForecastRequestSerializer(data=request.data)
        if serializer.is_valid():
            ids = serializer.validated_data["ids"]

            updated_products = []
            for id in ids:
                try:
                    product = Product.objects.get(id=id)
                    
                    #currently a mock function but can easily be replaced by actual working ai model 
                    forecast = mock_demand_forecast(
                        product.cost_price, product.selling_price, product.stock_available
                    )

                    product.demand_forecast = forecast
                    product.save(update_fields=["demand_forecast"])
                    updated_products.append({
                        "id": product.id,
                        "name": product.name,
                        "demand_forecast": forecast
                    })
                except Product.DoesNotExist:
                    continue 

            return api_response(
                True,
                "Demand forecast updated successfully",
                status.HTTP_200_OK,
                {
                    "updated_count": len(updated_products),
                    "updated_products": updated_products
                }
            )

        return api_response(False, "Invalid data", status.HTTP_400_BAD_REQUEST, serializer.errors)

class ProductListView(APIView):
    authentication_classes = [JWTAuthenticationFromCookie]
    permission_classes = [IsAuthenticated, HasPermission]
    required_permission = 'PRODUCT_LIST'

    def get(self, request):
        serializer = ProductListRequestSerializer(data=request.query_params)
        cache_key = "product_list"
        cached_data = cache.get(cache_key)
        if cached_data:
            return api_response(True, "Products fetched successfully", status.HTTP_200_OK, cached_data) 

        if serializer.is_valid():
            page = serializer.validated_data.get("page", 1)
            limit = serializer.validated_data.get("limit", 30)
            category = serializer.validated_data.get("category", "").strip()
            search = serializer.validated_data.get("search", "").strip()

            offset = (page - 1) * limit

            queryset = Product.objects.all()

            if category:
                queryset = queryset.filter(category__iexact=category)

            if search:
                queryset = queryset.filter(
                    Q(name__icontains=search) | Q(description__icontains=search)
                )

            total_count = queryset.count()

            products = queryset.order_by("id")[offset:offset + limit]

            product_list = list(products.values(
                "name",
                "description",
                "cost_price",
                "selling_price",
                "category",
                "stock_available",
                "units_sold",
                "demand_forecast",
                "product_id",
                "id"
            ))

            cache.set(cache_key, {
                    "total": total_count,
                    "page": page,
                    "limit": limit,
                    "products": product_list
                })
            
            return api_response(
                True,
                "Products fetched successfully",
                status.HTTP_200_OK,
                {
                    "total": total_count,
                    "page": page,
                    "limit": limit,
                    "products": product_list
                }
            )

        return api_response(False, "Invalid query params", status.HTTP_400_BAD_REQUEST, serializer.errors)
    
class ProductWithOptimizedPriceView(APIView):
    authentication_classes = [JWTAuthenticationFromCookie]
    permission_classes = [IsAuthenticated, HasPermission]
    required_permission = 'PRICE_OPTIMIZATION'

    def get(self, request):
        serializer = ProductListRequestSerializer(data=request.query_params)
        if serializer.is_valid():
            page = serializer.validated_data.get("page", 1)
            limit = serializer.validated_data.get("limit", 30)
            category = serializer.validated_data.get("category", "").strip()
            search = serializer.validated_data.get("search", "").strip()

            offset = (page - 1) * limit

            queryset = Product.objects.all()

            if category:
                queryset = queryset.filter(category__iexact=category)

            if search:
                queryset = queryset.filter(
                    Q(name__icontains=search) | Q(description__icontains=search)
                )

            total_count = queryset.count()

            products = queryset.order_by("id")[offset:offset + limit]

            product_list = []
            for p in products:
                #currently a mock function but can easily be replaced by actual working ai model 
                optimized_price = mock_price_optimization(
                    p.cost_price, p.selling_price, p.stock_available
                )
                product_list.append({
                    "name": p.name,
                    "category": p.category,
                    "description": p.description,
                    "cost_price": p.cost_price,
                    "selling_price": p.selling_price,
                    "demand_forecast": p.demand_forecast,
                    "optimized_price": optimized_price
                })

            return api_response(
                True,
                "Products with optimized price fetched successfully",
                status.HTTP_200_OK,
                {
                    "total": total_count,
                    "page": page,
                    "limit": limit,
                    "products": product_list
                }
            )

        return api_response(False, "Invalid query params", status.HTTP_400_BAD_REQUEST, serializer.errors)

class ProductChartDataView(APIView):
    authentication_classes = [JWTAuthenticationFromCookie]
    permission_classes = [IsAuthenticated, HasPermission]
    required_permission = 'CHART_DATA'

    def get(self, request):
        serializer = DemandForecastRequestSerializer(data=request.data)
        if serializer.is_valid():
            product_ids = serializer.validated_data["product_ids"]

            products = Product.objects.filter(product_id__in=product_ids)

            data = [
                {
                    "name": p.name,
                    "selling_price": float(p.selling_price),
                    "demand_forecast": p.demand_forecast
                }
                for p in products
            ]

            return api_response(
                True,
                "Product chart data fetched successfully",
                status.HTTP_200_OK,
                data
            )

        return api_response(False, "Invalid request data", status.HTTP_400_BAD_REQUEST, serializer.errors)
    
class DistinctCategoriesView(APIView):
    authentication_classes = [JWTAuthenticationFromCookie]
    permission_classes = [IsAuthenticated, HasPermission]
    required_permission = 'CATEGORY_LIST' 

    def get(self, request):
        categories = Product.objects.values_list('category', flat=True).distinct()
        return api_response(
            True,
            "Distinct categories fetched successfully",
            status.HTTP_200_OK,
            list(categories)
        )