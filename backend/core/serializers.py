from decimal import Decimal
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework import serializers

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


def build_absolute_image(request, obj):
    """Return a full URL for uploaded images, or the stored image_url."""
    if getattr(obj, 'image', None):
        url = obj.image.url
        if request is not None:
            return request.build_absolute_uri(url)
        return url
    return getattr(obj, 'image_url', '') or ''


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'full_name',
            'is_staff',
            'is_superuser',
            'is_active',
            'date_joined',
        ]
        read_only_fields = ['id', 'is_superuser', 'date_joined']

    def get_full_name(self, obj):
        name = f'{obj.first_name} {obj.last_name}'.strip()
        return name or obj.username


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True, min_length=6, required=False)

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'confirm_password']

    def validate_username(self, value):
        cleaned = value.strip()
        if User.objects.filter(username__iexact=cleaned).exists():
            raise serializers.ValidationError('This username is already taken.')
        return cleaned

    def validate_email(self, value):
        cleaned = value.strip().lower()
        if cleaned and User.objects.filter(email__iexact=cleaned).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return cleaned

    def validate(self, attrs):
        confirm = attrs.pop('confirm_password', None)
        if confirm is not None and attrs['password'] != confirm:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        return attrs

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'].strip(),
            email=validated_data.get('email', '').strip().lower(),
            password=validated_data['password'],
            first_name=validated_data.get('first_name', '').strip(),
            last_name=validated_data.get('last_name', '').strip(),
        )
        Cart.objects.get_or_create(user=user)
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        identifier = attrs.get('username', '').strip()
        password = attrs.get('password', '')

        username = identifier
        if '@' in identifier:
            matched = User.objects.filter(email__iexact=identifier).first()
            if matched:
                username = matched.username

        user = authenticate(username=username, password=password)
        if not user:
            raise serializers.ValidationError('Invalid username/email or password.')
        if not user.is_active:
            raise serializers.ValidationError('This account has been deactivated.')
        attrs['user'] = user
        return attrs


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(source='products.count', read_only=True)
    restaurant_count = serializers.IntegerField(source='restaurants.count', read_only=True)

    class Meta:
        model = Category
        fields = [
            'id',
            'name',
            'slug',
            'category_type',
            'description',
            'image_url',
            'product_count',
            'restaurant_count',
            'created_at',
        ]
        read_only_fields = ['id', 'slug', 'created_at']


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, default='')
    display_image = serializers.SerializerMethodField()
    discount_percent = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id',
            'category',
            'category_name',
            'name',
            'slug',
            'brand',
            'description',
            'price',
            'original_price',
            'discount_percent',
            'stock',
            'image',
            'image_url',
            'display_image',
            'rating',
            'is_featured',
            'is_available',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']

    def get_display_image(self, obj):
        return build_absolute_image(self.context.get('request'), obj)

    def get_discount_percent(self, obj):
        if obj.original_price and obj.original_price > obj.price:
            pct = ((obj.original_price - obj.price) / obj.original_price) * 100
            return round(pct)
        return 0


class MenuItemSerializer(serializers.ModelSerializer):
    restaurant_name = serializers.CharField(source='restaurant.name', read_only=True)
    display_image = serializers.SerializerMethodField()

    class Meta:
        model = MenuItem
        fields = [
            'id',
            'restaurant',
            'restaurant_name',
            'name',
            'section',
            'description',
            'price',
            'is_veg',
            'is_bestseller',
            'is_available',
            'image',
            'image_url',
            'display_image',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_display_image(self, obj):
        return build_absolute_image(self.context.get('request'), obj)


class RestaurantSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, default='')
    display_image = serializers.SerializerMethodField()
    menu_count = serializers.IntegerField(source='menu_items.count', read_only=True)

    class Meta:
        model = Restaurant
        fields = [
            'id',
            'category',
            'category_name',
            'name',
            'slug',
            'cuisine_type',
            'description',
            'address',
            'phone',
            'opening_hours',
            'delivery_time_mins',
            'min_order_amount',
            'rating',
            'image',
            'image_url',
            'display_image',
            'menu_count',
            'is_featured',
            'is_open',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']

    def get_display_image(self, obj):
        return build_absolute_image(self.context.get('request'), obj)


class RestaurantDetailSerializer(RestaurantSerializer):
    menu_items = MenuItemSerializer(many=True, read_only=True)

    class Meta(RestaurantSerializer.Meta):
        fields = RestaurantSerializer.Meta.fields + ['menu_items']


class CartItemSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(read_only=True)
    unit_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    line_total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    image_url = serializers.SerializerMethodField()
    source_name = serializers.SerializerMethodField()
    is_available = serializers.SerializerMethodField()
    max_stock = serializers.SerializerMethodField()
    is_veg = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            'id',
            'item_type',
            'product',
            'menu_item',
            'item_name',
            'source_name',
            'image_url',
            'unit_price',
            'quantity',
            'line_total',
            'is_available',
            'max_stock',
            'is_veg',
            'added_at',
        ]

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.item_type == 'product' and obj.product:
            return build_absolute_image(request, obj.product)
        if obj.item_type == 'menu_item' and obj.menu_item:
            return build_absolute_image(request, obj.menu_item) or build_absolute_image(request, obj.menu_item.restaurant)
        return ''

    def get_source_name(self, obj):
        if obj.item_type == 'product' and obj.product:
            return obj.product.brand or (obj.product.category.name if obj.product.category else 'Shop')
        if obj.item_type == 'menu_item' and obj.menu_item:
            return obj.menu_item.restaurant.name
        return ''

    def get_is_available(self, obj):
        if obj.item_type == 'product' and obj.product:
            return obj.product.is_available and obj.product.stock > 0
        if obj.item_type == 'menu_item' and obj.menu_item:
            return obj.menu_item.is_available and obj.menu_item.restaurant.is_open
        return False

    def get_max_stock(self, obj):
        if obj.item_type == 'product' and obj.product:
            return obj.product.stock
        return 50

    def get_is_veg(self, obj):
        if obj.item_type == 'menu_item' and obj.menu_item:
            return obj.menu_item.is_veg
        return None


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_items = serializers.IntegerField(read_only=True)
    subtotal = serializers.SerializerMethodField()
    delivery_fee = serializers.SerializerMethodField()
    total_amount = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = [
            'id',
            'items',
            'total_items',
            'subtotal',
            'delivery_fee',
            'total_amount',
            'updated_at',
        ]

    def _compute_totals(self, obj):
        subtotal = sum((item.line_total for item in obj.items.select_related('product', 'menu_item').all()), Decimal('0.00'))
        if subtotal == Decimal('0.00'):
            delivery = Decimal('0.00')
        elif subtotal >= Decimal('999.00'):
            delivery = Decimal('0.00')
        else:
            delivery = Decimal('49.00')
        return subtotal, delivery, subtotal + delivery

    def get_subtotal(self, obj):
        return f'{self._compute_totals(obj)[0]:.2f}'

    def get_delivery_fee(self, obj):
        return f'{self._compute_totals(obj)[1]:.2f}'

    def get_total_amount(self, obj):
        return f'{self._compute_totals(obj)[2]:.2f}'


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = [
            'id',
            'item_type',
            'product',
            'menu_item',
            'item_name',
            'source_name',
            'image_url',
            'unit_price',
            'quantity',
            'line_total',
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    payment_method_display = serializers.CharField(source='get_payment_method_display', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id',
            'order_number',
            'user',
            'username',
            'user_email',
            'full_name',
            'phone',
            'address',
            'city',
            'postal_code',
            'notes',
            'payment_method',
            'payment_method_display',
            'status',
            'status_display',
            'subtotal',
            'delivery_fee',
            'total_amount',
            'items',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'order_number',
            'user',
            'payment_method',
            'subtotal',
            'delivery_fee',
            'total_amount',
            'created_at',
            'updated_at',
        ]


class PlaceOrderSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    phone = serializers.CharField(max_length=30)
    address = serializers.CharField()
    city = serializers.CharField(max_length=100)
    postal_code = serializers.CharField(max_length=20)
    notes = serializers.CharField(required=False, allow_blank=True, default='')


class AdminUserSerializer(serializers.ModelSerializer):
    order_count = serializers.IntegerField(source='orders.count', read_only=True)

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'is_staff',
            'is_active',
            'date_joined',
            'order_count',
        ]
        read_only_fields = ['id', 'username', 'date_joined', 'order_count']
