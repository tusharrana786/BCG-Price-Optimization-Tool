from rest_framework.routers import DefaultRouter
from .views import ProductViewSet, UpdateDemandForecastView, ProductListView, ProductWithOptimizedPriceView, ProductChartDataView, DistinctCategoriesView
from django.urls import path, include

router = DefaultRouter()
router.register('product', ProductViewSet, basename='product')

urlpatterns = [
    path('demand-forecast/', UpdateDemandForecastView.as_view()),
    path('product-list/', ProductListView.as_view()),
    path('optimized-prize-list/', ProductWithOptimizedPriceView.as_view()),
    path('chart-data/', ProductChartDataView.as_view()),
    path('categories/', DistinctCategoriesView.as_view()),
    path('', include(router.urls)),
]
