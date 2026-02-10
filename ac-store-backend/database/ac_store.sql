-- Database: ac_store
-- Create database and tables for AC Store

CREATE DATABASE IF NOT EXISTS ac_store;
USE ac_store;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'customer') DEFAULT 'customer',
    phone VARCHAR(50),
    address TEXT,
    remember_token VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    brand VARCHAR(255) NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    stock INT DEFAULT 0,
    description TEXT,
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_price DECIMAL(12, 2) NOT NULL,
    status ENUM('pending', 'paid', 'processing', 'shipped', 'completed', 'cancelled') DEFAULT 'pending',
    shipping_address TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Order Items table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    payment_method ENUM('bank_transfer', 'midtrans') DEFAULT 'bank_transfer',
    payment_proof VARCHAR(500),
    midtrans_transaction_id VARCHAR(255),
    midtrans_payment_type VARCHAR(50),
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    approved_by INT,
    approved_at TIMESTAMP NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Insert default admin user
-- Password: admin123
INSERT INTO users (name, email, password, role, phone, address) VALUES
('Admin User', 'admin@acstore.com', '$2b$10$DXJ64v.pIfWr6ywN4cpyZuMRGXsNypDvMqAbb7EJ.SloSGchXtmaW', 'admin', '081234567890', 'Jl. Admin No. 1');

-- Insert sample customer
-- Password: customer123
INSERT INTO users (name, email, password, role, phone, address) VALUES
('Customer Demo', 'customer@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'customer', '081234567891', 'Jl. Customer No. 1');

-- Insert sample products
INSERT INTO products (name, brand, price, stock, description, image_url) VALUES
('Daikin Inverter Flash 1 PK', 'Daikin', 5200000, 15, 'AC Daikin Inverter Flash 1 PK (FTKQ25UVM4). Hemat listrik, dingin lebih cepat, dan tahan lama. Dilengkapi mode Low Watt dan filter anti-bakteri.', 'https://images.unsplash.com/photo-1614631446505-131454b9df3b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YWlyJTIwY29uZGl0aW9uZXJ8ZW58MHx8MHx8fDA%3D'),
('Panasonic Standard Non-Inverter 1/2 PK', 'Panasonic', 3450000, 20, 'AC Panasonic Standard 1/2 PK (CS-ZN5WKP). Pendinginan cepat dengan iAuto, R32 ramah lingkungan, dan hemat energi bintang 4.', 'https://images.unsplash.com/photo-1545622384-bad35d97d025?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8YWlyJTIwY29uZGl0aW9uZXJ8ZW58MHx8MHx8fDA%3D'),
('Sharp Plasmacluster Sayonara Panas 1 PK', 'Sharp', 4100000, 12, 'AC Sharp 1 PK dengan teknologi Plasmacluster Ion HD 7000. Membunuh virus dan bakteri di udara. Coanda Airflow untuk pendinginan yang lembut.', 'https://plus.unsplash.com/premium_photo-1677103216892-0b25e792c306?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8YWlyJTIwY29uZGl0aW9uZXJ8ZW58MHx8MHx8fDA%3D'),
('Gree Low Watt MOO5 1 PK', 'Gree', 3800000, 25, 'AC Gree 1 PK seri MOO5. Low watt hanya 660 Watt. Triple Protection (tahan api, anti bocor, anti temperatur tinggi). Garansi kompresor 10 tahun.', 'https://images.unsplash.com/photo-1507767931442-9727fa167876?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fGFpciUyMGNvbmRpdGlvbmVyfGVufDB8fDB8fHww'),
('Samsung WindFree Lite 1.5 PK', 'Samsung', 6500000, 8, 'AC Samsung WindFree 1.5 PK. Dingin tanpa hembusan angin langsung yang menggigil. Hemat energi hingga 73% dengan Digital Inverter Boost.', 'https://images.unsplash.com/photo-1577732986475-2ce0cece25d8?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTV8fGFpciUyMGNvbmRpdGlvbmVyfGVufDB8fDB8fHww'),
('LG Dual Inverter 2 PK', 'LG', 8200000, 5, 'AC LG Dual Inverter 2 PK. Pendinginan 40% lebih cepat dengan hemat listrik hingga 70%. Dilengkapi Watt Control dan ThinQ App control.', 'https://images.unsplash.com/photo-1555677987-24a9c680879f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjZ8fGFpciUyMGNvbmRpdGlvbmVyfGVufDB8fDB8fHww'),
('Mitsubishi Electric Inverter 1 PK', 'Mitsubishi', 5800000, 10, 'AC Mitsubishi Electric JP Series 1 PK. Kualitas Jepang yang tangguh. Low noise operation dan Easy Clean design untuk perawatan mudah.', 'https://images.unsplash.com/photo-1632009230571-0ce70acbd454?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NTZ8fGFpciUyMGNvbmRpdGlvbmVyfGVufDB8fDB8fHww'),
('Polytron Neuva Ice 1/2 PK', 'Polytron', 2900000, 30, 'AC Polytron Neuva Ice 1/2 PK. Pendinginan super cepat (Fast Cooling). High EER bintang 4. Dilengkapi HEPA filter.', 'https://images.unsplash.com/photo-1620919137021-d1c97042c13d?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NTV8fGFpciUyMGNvbmRpdGlvbmVyfGVufDB8fDB8fHww');

-- Sample completed order
INSERT INTO orders (user_id, total_price, status, shipping_address) VALUES
(2, 3500000, 'completed', 'Jl. Sample No. 123, Jakarta');

INSERT INTO order_items (order_id, product_id, quantity, price) VALUES
(1, 1, 1, 3500000);

INSERT INTO payments (order_id, amount, status, approved_by, approved_at) VALUES
(1, 3500000, 'approved', 1, NOW());
