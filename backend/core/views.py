import uuid
from decimal import Decimal

from django.contrib.auth.models import User
from django.db import transaction
from django.db.models import Q, Sum
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import (
    Cart,
    CartItem,
    Category,
    MenuItem,
    Order,
    OrderItem,
    Product,
    Restaurant,
)
from .permissions import IsOwnerOrAdmin
from .serializers import (
    AdminUserSerializer,
    CartSerializer,
    CategorySerializer,
    LoginSerializer,
    MenuItemSerializer,
    OrderSerializer,
    PlaceOrderSerializer,
    ProductSerializer,
    RegisterSerializer,
    RestaurantDetailSerializer,
    RestaurantSerializer,
    UserSerializer,
    build_absolute_image,
)


def _issue_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


def _generate_order_number():
    return f'SD-{uuid.uuid4().hex[:8].upper()}'


# ---------------------------------------------------------------------------
# Auth Endpoints
# ---------------------------------------------------------------------------

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        tokens = _issue_tokens_for_user(user)
        return Response(
            {
                'user': UserSerializer(user).data,
                'tokens': tokens,
                'message': 'Account created successfully.',
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        tokens = _issue_tokens_for_user(user)
        return Response(
            {
                'user': UserSerializer(user).data,
                'tokens': tokens,
                'message': 'Logged in successfully.',
            },
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        refresh_token = request.data.get('refresh')
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except Exception:
                pass
        return Response({'message': 'Logged out successfully.'}, status=status.HTTP_200_OK)


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        user = request.user
        user.first_name = request.data.get('first_name', user.first_name)
        user.last_name = request.data.get('last_name', user.last_name)
        email = request.data.get('email')
        if email is not None:
            email = email.strip().lower()
            if email and User.objects.filter(email__iexact=email).exclude(pk=user.pk).exists():
                return Response({'email': ['This email is already in use.']}, status=status.HTTP_400_BAD_REQUEST)
            user.email = email
        user.save()
        return Response(UserSerializer(user).data)


# ---------------------------------------------------------------------------
# Public Catalog Endpoints
# ---------------------------------------------------------------------------

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def home_overview(request):
    product_categories = Category.objects.filter(category_type='product')[:8]
    restaurant_categories = Category.objects.filter(category_type='restaurant')[:8]
    featured_products = Product.objects.filter(is_available=True).select_related('category')[:8]
    featured_restaurants = Restaurant.objects.filter(is_open=True).select_related('category')[:6]
    bestseller_dishes = MenuItem.objects.filter(
        is_available=True, is_bestseller=True, restaurant__is_open=True
    ).select_related('restaurant')[:6]

    return Response(
        {
            'product_categories': CategorySerializer(product_categories, many=True, context={'request': request}).data,
            'restaurant_categories': CategorySerializer(restaurant_categories, many=True, context={'request': request}).data,
            'featured_products': ProductSerializer(featured_products, many=True, context={'request': request}).data,
            'featured_restaurants': RestaurantSerializer(featured_restaurants, many=True, context={'request': request}).data,
            'bestseller_dishes': MenuItemSerializer(bestseller_dishes, many=True, context={'request': request}).data,
            'stats': {
                'products': Product.objects.filter(is_available=True).count(),
                'restaurants': Restaurant.objects.filter(is_open=True).count(),
                'menu_items': MenuItem.objects.filter(is_available=True).count(),
                'categories': Category.objects.count(),
            },
        }
    )


class CategoryListView(generics.ListAPIView):
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = Category.objects.all()
        cat_type = self.request.query_params.get('type')
        if cat_type in ('product', 'restaurant'):
            qs = qs.filter(category_type=cat_type)
        return qs


class ProductListView(generics.ListAPIView):
    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = Product.objects.select_related('category').all()
        params = self.request.query_params

        if params.get('include_unavailable', '').lower() != 'true':
            qs = qs.filter(is_available=True)

        category = params.get('category')
        if category:
            if category.isdigit():
                qs = qs.filter(category_id=int(category))
            else:
                qs = qs.filter(category__slug=category)

        search = params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(name__icontains=search)
                | Q(brand__icontains=search)
                | Q(description__icontains=search)
                | Q(category__name__icontains=search)
            )

        featured = params.get('featured')
        if featured and featured.lower() == 'true':
            qs = qs.filter(is_featured=True)

        min_price = params.get('min_price')
        if min_price:
            try:
                qs = qs.filter(price__gte=Decimal(min_price))
            except Exception:
                pass

        max_price = params.get('max_price')
        if max_price:
            try:
                qs = qs.filter(price__lte=Decimal(max_price))
            except Exception:
                pass

        sort = params.get('sort', 'featured')
        sort_map = {
            'price_asc': ['price', 'name'],
            'price_desc': ['-price', 'name'],
            'rating': ['-rating', 'name'],
            'newest': ['-created_at'],
            'name': ['name'],
            'featured': ['-is_featured', '-rating', '-created_at'],
        }
        return qs.order_by(*sort_map.get(sort, sort_map['featured']))


class ProductDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        try:
            product = Product.objects.select_related('category').get(pk=pk)
        except Product.DoesNotExist:
            return Response({'detail': 'Product not found.'}, status=status.HTTP_404_NOT_FOUND)

        related_qs = Product.objects.filter(is_available=True).exclude(pk=product.pk)
        if product.category_id:
            same_cat = related_qs.filter(category_id=product.category_id)[:4]
            related = list(same_cat)
            if len(related) < 4:
                extras = related_qs.exclude(id__in=[p.id for p in related])[: 4 - len(related)]
                related.extend(extras)
        else:
            related = list(related_qs[:4])

        return Response(
            {
                'product': ProductSerializer(product, context={'request': request}).data,
                'related_products': ProductSerializer(related, many=True, context={'request': request}).data,
            }
        )


class RestaurantListView(generics.ListAPIView):
    serializer_class = RestaurantSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = Restaurant.objects.select_related('category').all()
        params = self.request.query_params

        if params.get('include_closed', '').lower() != 'true':
            qs = qs.filter(is_open=True)

        category = params.get('category')
        if category:
            if category.isdigit():
                qs = qs.filter(category_id=int(category))
            else:
                qs = qs.filter(category__slug=category)

        cuisine = params.get('cuisine', '').strip()
        if cuisine:
            qs = qs.filter(cuisine_type__icontains=cuisine)

        search = params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(name__icontains=search)
                | Q(cuisine_type__icontains=search)
                | Q(description__icontains=search)
                | Q(address__icontains=search)
                | Q(menu_items__name__icontains=search)
            ).distinct()

        featured = params.get('featured')
        if featured and featured.lower() == 'true':
            qs = qs.filter(is_featured=True)

        sort = params.get('sort', 'featured')
        sort_map = {
            'rating': ['-rating', 'name'],
            'delivery_time': ['delivery_time_mins', '-rating'],
            'name': ['name'],
            'featured': ['-is_featured', '-rating', 'name'],
        }
        return qs.order_by(*sort_map.get(sort, sort_map['featured']))


class RestaurantDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        try:
            restaurant = Restaurant.objects.select_related('category').prefetch_related('menu_items').get(pk=pk)
        except Restaurant.DoesNotExist:
            return Response({'detail': 'Restaurant not found.'}, status=status.HTTP_404_NOT_FOUND)

        data = RestaurantDetailSerializer(restaurant, context={'request': request}).data
        items = restaurant.menu_items.all()

        veg_only = request.query_params.get('veg_only')
        if veg_only and veg_only.lower() == 'true':
            items = items.filter(is_veg=True)

        section = request.query_params.get('section', '').strip()
        if section:
            items = items.filter(section__iexact=section)

        search = request.query_params.get('search', '').strip()
        if search:
            items = items.filter(Q(name__icontains=search) | Q(description__icontains=search))

        all_sections = list(
            restaurant.menu_items.order_by('section').values_list('section', flat=True).distinct()
        )
        data['menu_items'] = MenuItemSerializer(items, many=True, context={'request': request}).data
        data['sections'] = all_sections
        return Response(data)


# ---------------------------------------------------------------------------
# Cart Endpoints (Database-persisted)
# ---------------------------------------------------------------------------

def _get_or_create_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart = _get_or_create_cart(request.user)
        return Response(CartSerializer(cart, context={'request': request}).data)


class CartAddItemView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        item_type = request.data.get('item_type')
        item_id = request.data.get('item_id')
        try:
            quantity = int(request.data.get('quantity', 1))
        except (TypeError, ValueError):
            return Response({'detail': 'Invalid quantity.'}, status=status.HTTP_400_BAD_REQUEST)

        if quantity < 1:
            return Response({'detail': 'Quantity must be at least 1.'}, status=status.HTTP_400_BAD_REQUEST)

        if item_type not in ('product', 'menu_item'):
            return Response({'detail': 'item_type must be "product" or "menu_item".'}, status=status.HTTP_400_BAD_REQUEST)

        cart = _get_or_create_cart(request.user)

        if item_type == 'product':
            try:
                product = Product.objects.get(pk=item_id)
            except Product.DoesNotExist:
                return Response({'detail': 'Product not found.'}, status=status.HTTP_404_NOT_FOUND)
            if not product.is_available or product.stock <= 0:
                return Response({'detail': 'This product is currently out of stock.'}, status=status.HTTP_400_BAD_REQUEST)

            cart_item, created = CartItem.objects.get_or_create(
                cart=cart,
                item_type='product',
                product=product,
                defaults={'quantity': min(quantity, product.stock)},
            )
            if not created:
                new_qty = cart_item.quantity + quantity
                if new_qty > product.stock:
                    return Response(
                        {'detail': f'Only {product.stock} left in stock for {product.name}.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                cart_item.quantity = new_qty
                cart_item.save()
        else:
            try:
                menu_item = MenuItem.objects.select_related('restaurant').get(pk=item_id)
            except MenuItem.DoesNotExist:
                return Response({'detail': 'Menu item not found.'}, status=status.HTTP_404_NOT_FOUND)
            if not menu_item.is_available or not menu_item.restaurant.is_open:
                return Response({'detail': 'This dish is currently unavailable.'}, status=status.HTTP_400_BAD_REQUEST)

            cart_item, created = CartItem.objects.get_or_create(
                cart=cart,
                item_type='menu_item',
                menu_item=menu_item,
                defaults={'quantity': min(quantity, 50)},
            )
            if not created:
                cart_item.quantity = min(cart_item.quantity + quantity, 50)
                cart_item.save()

        return Response(
            {
                'message': 'Added to cart.',
                'cart': CartSerializer(cart, context={'request': request}).data,
            },
            status=status.HTTP_200_OK,
        )


class CartItemUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        cart = _get_or_create_cart(request.user)
        try:
            cart_item = cart.items.select_related('product', 'menu_item').get(pk=pk)
        except CartItem.DoesNotExist:
            return Response({'detail': 'Cart item not found.'}, status=status.HTTP_404_NOT_FOUND)

        try:
            quantity = int(request.data.get('quantity', cart_item.quantity))
        except (TypeError, ValueError):
            return Response({'detail': 'Invalid quantity.'}, status=status.HTTP_400_BAD_REQUEST)

        if quantity <= 0:
            cart_item.delete()
        else:
            if cart_item.item_type == 'product' and cart_item.product:
                if quantity > cart_item.product.stock:
                    return Response(
                        {'detail': f'Only {cart_item.product.stock} left in stock.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
            else:
                quantity = min(quantity, 50)
            cart_item.quantity = quantity
            cart_item.save()

        return Response(CartSerializer(cart, context={'request': request}).data)

    def delete(self, request, pk):
        cart = _get_or_create_cart(request.user)
        try:
            cart_item = cart.items.get(pk=pk)
        except CartItem.DoesNotExist:
            return Response({'detail': 'Cart item not found.'}, status=status.HTTP_404_NOT_FOUND)
        cart_item.delete()
        return Response(CartSerializer(cart, context={'request': request}).data)


class CartClearView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request):
        cart = _get_or_create_cart(request.user)
        cart.items.all().delete()
        return Response(CartSerializer(cart, context={'request': request}).data)


# ---------------------------------------------------------------------------
# Order Endpoints (Cash on Delivery only — no online payment)
# ---------------------------------------------------------------------------

class OrderListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        orders = Order.objects.filter(user=request.user).prefetch_related('items')
        return Response(OrderSerializer(orders, many=True, context={'request': request}).data)

    @transaction.atomic
    def post(self, request):
        serializer = PlaceOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        cart = _get_or_create_cart(request.user)
        cart_items = list(
            cart.items.select_related('product', 'product__category', 'menu_item', 'menu_item__restaurant').all()
        )
        if not cart_items:
            return Response({'detail': 'Your cart is empty.'}, status=status.HTTP_400_BAD_REQUEST)

        # Validate availability and stock before placing order
        for item in cart_items:
            if item.item_type == 'product':
                if not item.product or not item.product.is_available:
                    return Response(
                        {'detail': f'{item.item_name} is no longer available.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                if item.quantity > item.product.stock:
                    return Response(
                        {'detail': f'Insufficient stock for {item.product.name}. Only {item.product.stock} left.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
            else:
                if not item.menu_item or not item.menu_item.is_available:
                    return Response(
                        {'detail': f'{item.item_name} is currently unavailable.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

        subtotal = sum((item.line_total for item in cart_items), Decimal('0.00'))
        delivery_fee = Decimal('0.00') if subtotal >= Decimal('999.00') else Decimal('49.00')
        total_amount = subtotal + delivery_fee

        order = Order.objects.create(
            user=request.user,
            order_number=_generate_order_number(),
            full_name=serializer.validated_data['full_name'],
            phone=serializer.validated_data['phone'],
            address=serializer.validated_data['address'],
            city=serializer.validated_data['city'],
            postal_code=serializer.validated_data['postal_code'],
            notes=serializer.validated_data.get('notes', ''),
            payment_method='cod',
            status='pending',
            subtotal=subtotal,
            delivery_fee=delivery_fee,
            total_amount=total_amount,
        )

        for item in cart_items:
            if item.item_type == 'product' and item.product:
                product = item.product
                source_name = product.brand or (product.category.name if product.category else 'Shop')
                img = build_absolute_image(request, product)
                OrderItem.objects.create(
                    order=order,
                    item_type='product',
                    product=product,
                    item_name=product.name,
                    source_name=source_name,
                    image_url=img,
                    unit_price=product.price,
                    quantity=item.quantity,
                    line_total=product.price * item.quantity,
                )
                product.stock = max(0, product.stock - item.quantity)
                product.save(update_fields=['stock', 'updated_at'])
            elif item.item_type == 'menu_item' and item.menu_item:
                dish = item.menu_item
                img = build_absolute_image(request, dish) or build_absolute_image(request, dish.restaurant)
                OrderItem.objects.create(
                    order=order,
                    item_type='menu_item',
                    menu_item=dish,
                    item_name=dish.name,
                    source_name=dish.restaurant.name,
                    image_url=img,
                    unit_price=dish.price,
                    quantity=item.quantity,
                    line_total=dish.price * item.quantity,
                )

        cart.items.all().delete()

        return Response(
            {
                'message': 'Order placed successfully! Pay with Cash on Delivery.',
                'order': OrderSerializer(order, context={'request': request}).data,
            },
            status=status.HTTP_201_CREATED,
        )


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]
    queryset = Order.objects.prefetch_related('items').all()


class OrderCancelView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request, pk):
        try:
            order = Order.objects.prefetch_related('items', 'items__product').get(pk=pk)
        except Order.DoesNotExist:
            return Response({'detail': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        if order.user != request.user and not request.user.is_staff:
            return Response({'detail': 'Not authorized.'}, status=status.HTTP_403_FORBIDDEN)

        if order.status != 'pending' and not request.user.is_staff:
            return Response(
                {'detail': 'Only pending orders can be cancelled.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if order.status != 'cancelled':
            order.status = 'cancelled'
            order.save(update_fields=['status', 'updated_at'])
            for item in order.items.all():
                if item.item_type == 'product' and item.product:
                    item.product.stock += item.quantity
                    item.product.save(update_fields=['stock', 'updated_at'])

        return Response(OrderSerializer(order, context={'request': request}).data)


# ---------------------------------------------------------------------------
# Admin Panel API Endpoints (is_staff required)
# ---------------------------------------------------------------------------

class AdminDashboardStatsView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        total_revenue = (
            Order.objects.exclude(status='cancelled').aggregate(total=Sum('total_amount'))['total']
            or Decimal('0.00')
        )
        recent_orders = Order.objects.prefetch_related('items').order_by('-created_at')[:6]
        return Response(
            {
                'stats': {
                    'categories': Category.objects.count(),
                    'products': Product.objects.count(),
                    'restaurants': Restaurant.objects.count(),
                    'menu_items': MenuItem.objects.count(),
                    'users': User.objects.count(),
                    'orders': Order.objects.count(),
                    'pending_orders': Order.objects.filter(status='pending').count(),
                    'revenue': f'{total_revenue:.2f}',
                    'low_stock_products': Product.objects.filter(stock__lte=5).count(),
                },
                'recent_orders': OrderSerializer(recent_orders, many=True, context={'request': request}).data,
            }
        )


class AdminCategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAdminUser]


class AdminProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related('category').all().order_by('-created_at')
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [JSONParser, MultiPartParser, FormParser]


class AdminRestaurantViewSet(viewsets.ModelViewSet):
    queryset = Restaurant.objects.select_related('category').all().order_by('-created_at')
    serializer_class = RestaurantSerializer
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [JSONParser, MultiPartParser, FormParser]


class AdminMenuItemViewSet(viewsets.ModelViewSet):
    serializer_class = MenuItemSerializer
    permission_classes = [permissions.IsAdminUser]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_queryset(self):
        qs = MenuItem.objects.select_related('restaurant').all().order_by('restaurant__name', 'section', 'name')
        restaurant_id = self.request.query_params.get('restaurant')
        if restaurant_id and restaurant_id.isdigit():
            qs = qs.filter(restaurant_id=int(restaurant_id))
        return qs


class AdminOrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.select_related('user').prefetch_related('items').all().order_by('-created_at')
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAdminUser]
    http_method_names = ['get', 'patch', 'delete', 'head', 'options']

    def partial_update(self, request, *args, **kwargs):
        order = self.get_object()
        new_status = request.data.get('status')
        valid_statuses = {choice[0] for choice in Order.STATUS_CHOICES}
        if new_status not in valid_statuses:
            return Response(
                {'detail': f'Invalid status. Choose from: {", ".join(sorted(valid_statuses))}'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        order.status = new_status
        order.save(update_fields=['status', 'updated_at'])
        return Response(OrderSerializer(order, context={'request': request}).data)


class AdminUserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by('-date_joined')
    serializer_class = AdminUserSerializer
    permission_classes = [permissions.IsAdminUser]
    http_method_names = ['get', 'patch', 'delete', 'head', 'options']

    def destroy(self, request, *args, **kwargs):
        target = self.get_object()
        if target.pk == request.user.pk:
            return Response({'detail': 'You cannot delete your own account.'}, status=status.HTTP_400_BAD_REQUEST)
        return super().destroy(request, *args, **kwargs)
