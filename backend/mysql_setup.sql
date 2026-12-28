-- Run this script in MySQL Workbench or the mysql CLI:
--   mysql -u root -p < mysql_setup.sql

CREATE DATABASE IF NOT EXISTS shop_and_dine
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE shop_and_dine;

-- Optional dedicated application user (update password before using in production):
-- CREATE USER IF NOT EXISTS 'shopdine_user'@'localhost' IDENTIFIED BY 'ChangeMe123!';
-- GRANT ALL PRIVILEGES ON shop_and_dine.* TO 'shopdine_user'@'localhost';
-- FLUSH PRIVILEGES;

-- Tables are created automatically when you run:
--   python manage.py migrate
-- Sample products, restaurants, menus, and accounts are added when you run:
--   python manage.py seed_data
