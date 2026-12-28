from decimal import Decimal
from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from django.db import transaction

from core.models import Cart, Category, MenuItem, Order, OrderItem, Product, Restaurant


class Command(BaseCommand):
    help = 'Seed the database with sample categories, products, restaurants, menu items, and demo users.'

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write('Seeding Shop & Dine database...')

        # ------------------------------------------------------------------
        # Demo Users
        # ------------------------------------------------------------------
        admin_user, admin_created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@shopanddine.local',
                'first_name': 'Store',
                'last_name': 'Admin',
                'is_staff': True,
                'is_superuser': True,
            },
        )
        if admin_created:
            admin_user.set_password('admin123')
            admin_user.save()
            Cart.objects.get_or_create(user=admin_user)
            self.stdout.write(self.style.SUCCESS('  Created admin user: admin / admin123'))

        customer, customer_created = User.objects.get_or_create(
            username='demo',
            defaults={
                'email': 'demo@shopanddine.local',
                'first_name': 'Aarav',
                'last_name': 'Sharma',
                'is_staff': False,
                'is_superuser': False,
            },
        )
        if customer_created:
            customer.set_password('demo123')
            customer.save()
            Cart.objects.get_or_create(user=customer)
            self.stdout.write(self.style.SUCCESS('  Created demo user: demo / demo123'))

        # ------------------------------------------------------------------
        # Categories
        # ------------------------------------------------------------------
        category_specs = [
            ('Electronics', 'product', 'Everyday audio, desk tech, and smart accessories.', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'),
            ('Home & Living', 'product', 'Minimal ceramics, warm lighting, and kitchen essentials.', 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80'),
            ('Fashion & Carry', 'product', 'Timeless everyday bags, wallets, and apparel.', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'),
            ('Wellness & Grooming', 'product', 'Botanical skincare, candles, and daily care.', 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=80'),
            ('Indian', 'restaurant', 'Regional curries, tandoor classics, and biryani.', 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80'),
            ('Italian & Pizza', 'restaurant', 'Wood-fired sourdough pizzas and fresh pasta.', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80'),
            ('Asian & Bowls', 'restaurant', 'Ramen, stir-fries, dim sum, and fresh rice bowls.', 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80'),
            ('Cafe & Bakery', 'restaurant', 'Specialty coffee, sourdough bakes, and desserts.', 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80'),
        ]

        categories = {}
        for name, ctype, desc, img in category_specs:
            obj, _ = Category.objects.get_or_create(
                name=name,
                category_type=ctype,
                defaults={'description': desc, 'image_url': img},
            )
            categories[(name, ctype)] = obj

        # ------------------------------------------------------------------
        # Products
        # ------------------------------------------------------------------
        product_specs = [
            {
                'category': categories[('Electronics', 'product')],
                'name': 'Studio Wireless Headphones',
                'brand': 'Sona Audio',
                'description': 'Matte charcoal over-ear Bluetooth headphones with active noise cancellation, 40-hour battery life, and memory-foam ear cushions for all-day comfort.',
                'price': Decimal('4999.00'),
                'original_price': Decimal('6499.00'),
                'stock': 24,
                'rating': Decimal('4.80'),
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': categories[('Electronics', 'product')],
                'name': 'Minimalist Smart Watch',
                'brand': 'Kronos',
                'description': 'Brushed aluminum smartwatch featuring health tracking, sleep insights, OLED always-on display, and 7-day battery performance.',
                'price': Decimal('6299.00'),
                'original_price': Decimal('7999.00'),
                'stock': 16,
                'rating': Decimal('4.65'),
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': categories[('Electronics', 'product')],
                'name': 'Compact Bluetooth Speaker',
                'brand': 'Sona Audio',
                'description': 'Warm acoustic room-filling speaker wrapped in woven fabric with USB-C fast charging and splash-resistant casing.',
                'price': Decimal('2799.00'),
                'original_price': Decimal('3499.00'),
                'stock': 32,
                'rating': Decimal('4.55'),
                'is_featured': False,
                'image_url': 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': categories[('Home & Living', 'product')],
                'name': 'Handcrafted Ceramic Mug Set',
                'brand': 'Earthline Studio',
                'description': 'Set of two speckled stoneware mugs glazed in warm oat matte finish. Microwave and dishwasher safe for slow mornings.',
                'price': Decimal('899.00'),
                'original_price': Decimal('1199.00'),
                'stock': 45,
                'rating': Decimal('4.90'),
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': categories[('Home & Living', 'product')],
                'name': 'Brushed Brass Desk Lamp',
                'brand': 'Lumen Craft',
                'description': 'Adjustable mid-century reading lamp with warm dimmable LED bulb and weighted travertine base.',
                'price': Decimal('3499.00'),
                'original_price': Decimal('4299.00'),
                'stock': 14,
                'rating': Decimal('4.75'),
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': categories[('Home & Living', 'product')],
                'name': 'Pour-Over Coffee Carafe',
                'brand': 'Roast House',
                'description': 'Borosilicate glass dripper with walnut collar and reusable stainless mesh filter for crisp specialty coffee at home.',
                'price': Decimal('1599.00'),
                'original_price': None,
                'stock': 28,
                'rating': Decimal('4.70'),
                'is_featured': False,
                'image_url': 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': categories[('Fashion & Carry', 'product')],
                'name': 'Full-Grain Leather Cardholder',
                'brand': 'Hide & Stitch',
                'description': 'Slim vegetable-tanned leather wallet with 6 card slots and central folded-cash pocket that develops a rich patina.',
                'price': Decimal('1299.00'),
                'original_price': Decimal('1699.00'),
                'stock': 40,
                'rating': Decimal('4.85'),
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': categories[('Fashion & Carry', 'product')],
                'name': 'Everyday Canvas Tote Bag',
                'brand': 'Northwind',
                'description': 'Heavyweight 16oz organic cotton tote with padded 15-inch laptop sleeve, interior bottle pocket, and magnetic snap.',
                'price': Decimal('1499.00'),
                'original_price': None,
                'stock': 30,
                'rating': Decimal('4.60'),
                'is_featured': False,
                'image_url': 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': categories[('Fashion & Carry', 'product')],
                'name': 'Classic Running Sneakers',
                'brand': 'Stride Co.',
                'description': 'Lightweight breathable mesh sneakers paired with cushioned foam midsoles for effortless city walks and travel.',
                'price': Decimal('3899.00'),
                'original_price': Decimal('4799.00'),
                'stock': 18,
                'rating': Decimal('4.50'),
                'is_featured': False,
                'image_url': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': categories[('Wellness & Grooming', 'product')],
                'name': 'Botanical Vitamin C Serum',
                'brand': 'Aura Botanics',
                'description': 'Lightweight daily brightening serum in UV-protective amber glass with plant-derived vitamin C, ferulic acid, and hyaluronic hydration.',
                'price': Decimal('1149.00'),
                'original_price': Decimal('1399.00'),
                'stock': 36,
                'rating': Decimal('4.78'),
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': categories[('Wellness & Grooming', 'product')],
                'name': 'Cedar & Fig Soy Candle',
                'brand': 'Quiet Hours',
                'description': 'Hand-poured 100% natural soy wax candle with warm cedarwood, crushed fig leaf, and subtle vanilla notes (50-hour burn).',
                'price': Decimal('799.00'),
                'original_price': None,
                'stock': 50,
                'rating': Decimal('4.82'),
                'is_featured': False,
                'image_url': 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': categories[('Wellness & Grooming', 'product')],
                'name': 'Herbal Bath & Body Trio',
                'brand': 'Aura Botanics',
                'description': 'Sulfate-free eucalyptus body wash, nourishing almond lotion, and shea hand balm curated as a refreshing daily gift set.',
                'price': Decimal('1899.00'),
                'original_price': Decimal('2299.00'),
                'stock': 12,
                'rating': Decimal('4.70'),
                'is_featured': False,
                'image_url': 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80',
            },
        ]

        created_products = []
        for spec in product_specs:
            prod, _ = Product.objects.get_or_create(name=spec['name'], defaults=spec)
            created_products.append(prod)

        # ------------------------------------------------------------------
        # Restaurants & Menu Items
        # ------------------------------------------------------------------
        restaurant_specs = [
            {
                'category': categories[('Italian & Pizza', 'restaurant')],
                'name': 'Forno & Basil',
                'cuisine_type': 'Italian, Wood-Fired Pizza',
                'description': '48-hour fermented sourdough pizzas, hand-rolled pasta, and bright Mediterranean salads fired in our brick oven.',
                'address': '14 Indiranagar 12th Main, Bengaluru',
                'phone': '+91 98450 11223',
                'opening_hours': '11:30 AM - 11:00 PM',
                'delivery_time_mins': 28,
                'min_order_amount': Decimal('250.00'),
                'rating': Decimal('4.85'),
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80',
                'menu': [
                    ('Margherita Sourdough Pizza', 'Pizzas', 'San Marzano tomato sauce, fior di latte mozzarella, fresh basil, and cold-pressed olive oil.', Decimal('449.00'), True, True),
                    ('Truffle Mushroom Pizza', 'Pizzas', 'Roasted cremini & oyster mushrooms, garlic cream, thyme, and aged parmesan.', Decimal('549.00'), True, True),
                    ('Spicy Diavola Pizza', 'Pizzas', 'Crispy pepperoni, pickled jalapenos, chili honey drizzle, and melted mozzarella.', Decimal('599.00'), False, False),
                    ('Tagliatelle Pesto Genovese', 'Fresh Pasta', 'Handmade ribbon pasta tossed in basil pine-nut pesto with cherry tomatoes.', Decimal('479.00'), True, True),
                    ('Classic Tiramisu Jar', 'Desserts', 'Espresso-soaked savoiardi layered with whipped mascarpone and dark cocoa.', Decimal('269.00'), True, False),
                ],
            },
            {
                'category': categories[('Indian', 'restaurant')],
                'name': 'Saffron Courtyard',
                'cuisine_type': 'North Indian, Tandoor & Biryani',
                'description': 'Slow-simmered heirloom curries, charcoal-kissed tandoor plates, and fragrant dum biryanis crafted fresh daily.',
                'address': '82 Koramangala 4th Block, Bengaluru',
                'phone': '+91 98450 33445',
                'opening_hours': '12:00 PM - 11:30 PM',
                'delivery_time_mins': 32,
                'min_order_amount': Decimal('300.00'),
                'rating': Decimal('4.78'),
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
                'menu': [
                    ('Paneer Tikka Masala', 'Main Course', 'Chargrilled cottage cheese simmered in velvet tomato-cashew gravy.', Decimal('349.00'), True, True),
                    ('Smoked Butter Chicken', 'Main Course', 'Tandoor-roasted chicken in rich fenugreek-infused butter tomato sauce.', Decimal('399.00'), False, True),
                    ('Hyderabadi Dum Biryani', 'Biryani & Rice', 'Long-grain saffron basmati slow-cooked with whole spices, served with raita.', Decimal('429.00'), False, True),
                    ('Dal Makhani Overnight', 'Main Course', 'Black lentils simmered 12 hours with cultured butter and mild cream.', Decimal('299.00'), True, False),
                    ('Garlic Butter Naan Basket', 'Breads', 'Two fluffy tandoori naans brushed with roasted garlic butter and coriander.', Decimal('129.00'), True, False),
                ],
            },
            {
                'category': categories[('Asian & Bowls', 'restaurant')],
                'name': 'Kuro Ramen House',
                'cuisine_type': 'Japanese, Ramen & Bao',
                'description': 'Comforting slow-simmered broths, springy artisan noodles, steamed bao buns, and crisp gyoza dumplings.',
                'address': '29 Church Street, Bengaluru',
                'phone': '+91 98450 55667',
                'opening_hours': '12:30 PM - 10:30 PM',
                'delivery_time_mins': 35,
                'min_order_amount': Decimal('300.00'),
                'rating': Decimal('4.82'),
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=80',
                'menu': [
                    ('Spicy Miso Ramen', 'Ramen Bowls', 'Roasted miso broth, wavy noodles, sweet corn, bamboo shoots, soft egg, and chili oil.', Decimal('489.00'), True, True),
                    ('Chicken Shoyu Ramen', 'Ramen Bowls', 'Clear aromatic soy broth topped with seared chicken, scallion oil, and nori.', Decimal('519.00'), False, True),
                    ('Crispy Tofu Teriyaki Bowl', 'Rice Bowls', 'Steamed jasmine rice, glazed tofu, charred broccoli, and toasted sesame.', Decimal('379.00'), True, False),
                    ('Steamed Shiitake Bao (2 pcs)', 'Small Plates', 'Pillow-soft bao stuffed with soy-glazed mushrooms and pickled cucumber.', Decimal('299.00'), True, False),
                    ('Pan-Seared Chicken Gyoza', 'Small Plates', 'Six crisp-bottom dumplings served with house yuzu-soy dipping sauce.', Decimal('319.00'), False, False),
                ],
            },
            {
                'category': categories[('Cafe & Bakery', 'restaurant')],
                'name': 'Mornings & Crumb',
                'cuisine_type': 'Cafe, Brunch & Artisan Bakery',
                'description': 'Small-batch specialty coffee, laminated French pastries, sourdough tartines, and all-day brunch bowls.',
                'address': '5 Lavelle Road Lane, Bengaluru',
                'phone': '+91 98450 77889',
                'opening_hours': '8:00 AM - 8:30 PM',
                'delivery_time_mins': 22,
                'min_order_amount': Decimal('180.00'),
                'rating': Decimal('4.72'),
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80',
                'menu': [
                    ('Avocado Sourdough Toast', 'Brunch', 'Smashed Hass avocado, feta crumble, poached herbs, and toasted dukkah.', Decimal('329.00'), True, True),
                    ('Butter Croissant Duo', 'Bakery', 'Freshly baked flaky French butter croissants dusted with light sugar glaze.', Decimal('239.00'), True, False),
                    ('Cold Brew Hazelnut Latte', 'Coffee', '18-hour steeped estate cold brew layered with oat milk and toasted hazelnut.', Decimal('229.00'), True, True),
                    ('Dark Chocolate Sea Salt Cookie', 'Bakery', 'Chewy 70% dark couverture cookie finished with Maldon sea salt flakes.', Decimal('149.00'), True, False),
                    ('Grilled Pesto Chicken Panini', 'Sandwiches', 'Pressed ciabatta filled with herb chicken, pesto, roasted peppers, and provolone.', Decimal('359.00'), False, False),
                ],
            },
            {
                'category': categories[('Asian & Bowls', 'restaurant')],
                'name': 'Green Fork Kitchen',
                'cuisine_type': 'Healthy Bowls, Mediterranean',
                'description': 'Vibrant nutrient-packed grain bowls, cold-pressed juices, and wholesome wraps made with farm-fresh greens.',
                'address': '101 HSR Layout Sector 2, Bengaluru',
                'phone': '+91 98450 99001',
                'opening_hours': '10:00 AM - 10:00 PM',
                'delivery_time_mins': 25,
                'min_order_amount': Decimal('200.00'),
                'rating': Decimal('4.68'),
                'is_featured': False,
                'image_url': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
                'menu': [
                    ('Mediterranean Falafel Bowl', 'Grain Bowls', 'Quinoa, crispy herb falafel, roasted zucchini, hummus, and lemon tahini dressing.', Decimal('349.00'), True, True),
                    ('Peri-Peri Chicken Power Bowl', 'Grain Bowls', 'Charred peri-peri chicken, brown rice, black beans, salsa, and avocado crema.', Decimal('399.00'), False, True),
                    ('Smoky Roasted Tomato Soup', 'Soups', 'Slow-roasted vine tomatoes blended with basil and paired with sourdough croutons.', Decimal('219.00'), True, False),
                    ('Mango Chia Parfait', 'Desserts', 'Coconut chia pudding layered with fresh Alphonso mango puree and granola.', Decimal('249.00'), True, False),
                ],
            },
        ]

        created_dishes = []
        for rspec in restaurant_specs:
            menu_list = rspec.pop('menu')
            restaurant, _ = Restaurant.objects.get_or_create(name=rspec['name'], defaults=rspec)
            for name, section, desc, price, is_veg, is_best in menu_list:
                dish, _ = MenuItem.objects.get_or_create(
                    restaurant=restaurant,
                    name=name,
                    defaults={
                        'section': section,
                        'description': desc,
                        'price': price,
                        'is_veg': is_veg,
                        'is_bestseller': is_best,
                        'is_available': True,
                    },
                )
                created_dishes.append(dish)

        # ------------------------------------------------------------------
        # One sample order for the demo user so Order History looks alive
        # ------------------------------------------------------------------
        if not Order.objects.filter(user=customer).exists() and created_products and created_dishes:
            p = created_products[3]  # Ceramic mug set
            d = created_dishes[0]    # Margherita pizza
            subtotal = p.price + d.price
            sample_order = Order.objects.create(
                user=customer,
                order_number='SD-DEMO1001',
                full_name='Aarav Sharma',
                phone='+91 98765 43210',
                address='42 Maple Residency, MG Road',
                city='Bengaluru',
                postal_code='560001',
                notes='Ring the bell once at the main gate.',
                payment_method='cod',
                status='delivered',
                subtotal=subtotal,
                delivery_fee=Decimal('0.00'),
                total_amount=subtotal,
            )
            OrderItem.objects.create(
                order=sample_order,
                item_type='product',
                product=p,
                item_name=p.name,
                source_name=p.brand,
                image_url=p.image_url,
                unit_price=p.price,
                quantity=1,
                line_total=p.price,
            )
            OrderItem.objects.create(
                order=sample_order,
                item_type='menu_item',
                menu_item=d,
                item_name=d.name,
                source_name=d.restaurant.name,
                image_url=d.restaurant.image_url,
                unit_price=d.price,
                quantity=1,
                line_total=d.price,
            )
            self.stdout.write(self.style.SUCCESS('  Created sample delivered order SD-DEMO1001'))

        self.stdout.write(
            self.style.SUCCESS(
                f'Done! Categories: {Category.objects.count()}, '
                f'Products: {Product.objects.count()}, '
                f'Restaurants: {Restaurant.objects.count()}, '
                f'Menu Items: {MenuItem.objects.count()}'
            )
        )
