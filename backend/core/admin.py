from django.contrib import admin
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


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'category_type', 'slug', 'created_at')
    list_filter = ('category_type',)
    search_fields = ('name', 'description')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'brand', 'price', 'stock', 'rating', 'is_featured', 'is_available')
    list_filter = ('category', 'is_featured', 'is_available')
    search_fields = ('name', 'brand', 'description')
    list_editable = ('price', 'stock', 'is_featured', 'is_available')
    prepopulated_fields = {'slug': ('name',)}


class MenuItemInline(admin.TabularInline):
    model = MenuItem
    extra = 1
    fields = ('name', 'section', 'price', 'is_veg', 'is_bestseller', 'is_available')


@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display = ('name', 'cuisine_type', 'delivery_time_mins', 'rating', 'is_featured', 'is_open')
    list_filter = ('cuisine_type', 'is_featured', 'is_open', 'category')
    search_fields = ('name', 'cuisine_type', 'address', 'description')
    list_editable = ('is_featured', 'is_open')
    prepopulated_fields = {'slug': ('name',)}
    inlines = [MenuItemInline]


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ('name', 'restaurant', 'section', 'price', 'is_veg', 'is_bestseller', 'is_available')
    list_filter = ('restaurant', 'section', 'is_veg', 'is_bestseller', 'is_available')
    search_fields = ('name', 'description', 'restaurant__name')
    list_editable = ('price', 'is_available', 'is_bestseller')


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('item_type', 'item_name', 'source_name', 'unit_price', 'quantity', 'line_total')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'user', 'full_name', 'total_amount', 'payment_method', 'status', 'created_at')
    list_filter = ('status', 'payment_method', 'created_at')
    search_fields = ('order_number', 'user__username', 'full_name', 'phone', 'city')
    list_editable = ('status',)
    readonly_fields = ('order_number', 'subtotal', 'delivery_fee', 'total_amount', 'created_at', 'updated_at')
    inlines = [OrderItemInline]


class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ('user', 'updated_at')
    search_fields = ('user__username', 'user__email')
    inlines = [CartItemInline]
