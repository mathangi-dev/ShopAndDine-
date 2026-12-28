# Shop & Dine — Dynamic E-Commerce Website for Products & Restaurants

A full-stack web application built with **React (Vite)** on the frontend, **Django REST Framework** on the backend, and **MySQL** as the database. Users can register and sign in, browse products and restaurant menus loaded dynamically from MySQL, combine retail items and dishes in a single cart, place **Cash on Delivery** orders (no online payment), and administrators can manage all records through both a **custom React Admin Panel** and the **Django Admin panel**.

---

## Features

- **Unified Shop & Dine Experience**
  - Browse lifestyle products by category, search keyword, and sort order (Featured, Price, Rating, Newest)
  - Explore restaurants with live menus grouped by section, dish search, and a **Veg Only** filter
  - Product detail pages with stock validation, discount badges, and related items
- **Authentication & Accounts**
  - User Registration and Login pages backed by **JWT authentication** (`djangorestframework-simplejwt`)
  - Login supports either username or email
  - Automatic token refresh and persistent sessions
- **Database-Synced Cart & Cash on Delivery Orders**
  - Add both **products** and **restaurant menu items** into the same cart
  - Quantity steppers, live stock checks, free delivery threshold (₹999+, else ₹49 flat)
  - Checkout strictly uses **Cash on Delivery (no online payment)**
  - Order confirmation screen, Order History page, and Cancel option for pending orders (restores product stock)
- **Full Admin Panel (Add, Edit & Delete)**
  - Built-in **React Admin Control Panel** (`/admin`) with live KPI stats and full CRUD for:
    - Products
    - Restaurants
    - Menu Items (filterable by restaurant)
    - Categories (product & restaurant)
    - Orders (status updates & deletion)
    - Users (toggle admin/active status & deletion)
  - Also includes a configured **Django Admin** at `http://127.0.0.1:8000/admin/`

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite 6, React Router 6, Lucide Icons, Custom CSS |
| Backend | Django 5+, Django REST Framework, Simple JWT, django-cors-headers |
| Database | **MySQL** (connected via pure-Python `PyMySQL` driver — no C++ build tools needed) |

---

## Project Structure

```text
shop_and_dine/
├── README.md
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   ├── mysql_setup.sql
│   ├── manage.py
│   ├── shop_and_dine_project/
│   │   ├── __init__.py          # Registers PyMySQL as MySQLdb
│   │   ├── settings.py          # MySQL default DB, JWT, CORS, media
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── asgi.py
│   └── core/
│       ├── models.py            # Category, Product, Restaurant, MenuItem, Cart, CartItem, Order, OrderItem
│       ├── serializers.py
│       ├── views.py
│       ├── urls.py
│       ├── permissions.py
│       ├── admin.py
│       └── management/commands/seed_data.py
└── frontend/
    ├── package.json
    ├── vite.config.js           # Proxies /api and /media -> http://127.0.0.1:8000
    ├── index.html
    ├── .env.example
    ├── public/images/           # Bundled hero photography
    └── src/
        ├── api/client.js
        ├── context/             # AuthContext, CartContext, ToastContext
        ├── components/          # Navbar, Footer, ProductCard, RestaurantCard, SmartImage, Modal, ProtectedRoute
        └── pages/               # Home, Shop, ProductDetail, Restaurants, RestaurantMenu, Cart, Checkout, Orders, Login, Register, AdminPanel
```

---

## Setup & Installation

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** and **npm**
- **MySQL 8.0+** (or XAMPP / MariaDB / MySQL Workbench)

---

### 1. Create the MySQL Database

Open MySQL Workbench or your terminal and run `backend/mysql_setup.sql`:

```bash
mysql -u root -p < backend/mysql_setup.sql
```

Or execute this query directly in MySQL:

```sql
CREATE DATABASE IF NOT EXISTS shop_and_dine
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

---

### 2. Backend Setup (Django + MySQL)

```bash
cd backend

# Create & activate a virtual environment
python -m venv venv
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# Windows (CMD):
venv\Scripts\activate.bat
# macOS / Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Configure environment variables (edit DB_USER and DB_PASSWORD for your MySQL setup)
cp .env.example .env    # On Windows PowerShell: Copy-Item .env.example .env

# Generate & apply database migrations to MySQL
python manage.py makemigrations core
python manage.py migrate

# Seed sample categories, products, restaurants, menus, and demo accounts
python manage.py seed_data

# Start the Django API server
python manage.py runserver
```

> **Tip:** For a quick preview without running a MySQL server, you can temporarily set `USE_SQLITE=True` in `backend/.env`. MySQL is the default (`USE_SQLITE=False`).

The backend will run at **`http://127.0.0.1:8000`**.
Django's built-in admin panel is at **`http://127.0.0.1:8000/admin/`**.

---

### 3. Frontend Setup (React + Vite)

Open a **second terminal**:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at **`http://localhost:5173`**.
Vite automatically proxies `/api` and `/media` requests to `http://127.0.0.1:8000`.

---

## Demo Login Accounts

Created automatically when you run `python manage.py seed_data`:

| Role | Username | Password | Access |
|------|----------|----------|--------|
| **Admin** | `admin` | `admin123` | React Admin Panel (`/admin`) + Django Admin + Customer features |
| **Customer** | `demo` | `demo123` | Shop, Restaurants, Cart, COD Checkout, Orders |

---

## Key API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register/` | Register a new user & receive JWT tokens |
| `POST` | `/api/auth/login/` | Login with username or email & receive JWT tokens |
| `POST` | `/api/auth/refresh/` | Refresh JWT access token |
| `GET` | `/api/auth/me/` | Get current authenticated user |
| `GET` | `/api/home/` | Featured categories, products, restaurants, stats |
| `GET` | `/api/categories/?type=product\|restaurant` | List categories |
| `GET` | `/api/products/?category=&search=&sort=` | Filter & search products |
| `GET` | `/api/products/<id>/` | Product detail & related products |
| `GET` | `/api/restaurants/?category=&search=&sort=` | Filter & search restaurants |
| `GET` | `/api/restaurants/<id>/` | Restaurant detail & full menu items |
| `GET` | `/api/cart/` | View current user's cart |
| `POST` | `/api/cart/add/` | Add a product or menu item to cart |
| `PATCH/DELETE` | `/api/cart/items/<id>/` | Update quantity or remove cart item |
| `DELETE` | `/api/cart/clear/` | Clear cart |
| `GET/POST` | `/api/orders/` | List user orders / Place Cash on Delivery order |
| `POST` | `/api/orders/<id>/cancel/` | Cancel a pending order & restore stock |
| `GET` | `/api/admin/stats/` | Admin dashboard KPIs & recent orders |
| `CRUD` | `/api/admin/categories/` | Manage categories (Admin only) |
| `CRUD` | `/api/admin/products/` | Manage products (Admin only) |
| `CRUD` | `/api/admin/restaurants/` | Manage restaurants (Admin only) |
| `CRUD` | `/api/admin/menu-items/` | Manage menu items (Admin only) |
| `GET/PATCH/DELETE` | `/api/admin/orders/` | Manage orders & update status (Admin only) |
| `GET/PATCH/DELETE` | `/api/admin/users/` | Manage user accounts & roles (Admin only) |

---

## License

Provided for educational and project submission use.
