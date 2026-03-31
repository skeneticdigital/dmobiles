-- TiDB Schema for Mobile Billing Software

-- Users Table for Username/Password Authentication
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customers Table (Service Records)
CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customerName VARCHAR(255) NOT NULL,
    phoneNumber VARCHAR(20) NOT NULL,
    address TEXT,
    dob DATE,
    mobileBrand VARCHAR(100),
    mobileModel VARCHAR(100),
    faultDescription TEXT,
    deviceImages JSON,
    barcode VARCHAR(100) UNIQUE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bills Table
CREATE TABLE IF NOT EXISTS bills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    billId VARCHAR(50) UNIQUE NOT NULL,
    barcodeId VARCHAR(100) UNIQUE,
    billType VARCHAR(20) DEFAULT 'Service', 
    customerName VARCHAR(255) NOT NULL,
    phoneNumber VARCHAR(20) NOT NULL,
    address TEXT,
    dob DATE,
    mobileBrand VARCHAR(100),
    mobileModel VARCHAR(100),
    productName VARCHAR(255),
    quantity INT DEFAULT 1,
    unitPrice DECIMAL(10, 2) DEFAULT 0,
    faultDescription TEXT,
    totalAmount DECIMAL(10, 2) NOT NULL,
    paidAmount DECIMAL(10, 2) DEFAULT 0,
    pendingAmount DECIMAL(10, 2) DEFAULT 0,
    status VARCHAR(50), 
    paymentStatus VARCHAR(50),
    repairStatus VARCHAR(50),
    isDeleted BOOLEAN DEFAULT FALSE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deletedAt TIMESTAMP NULL
);

-- Products Table (Inventory)
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    stock INT DEFAULT 0,
    unitPrice DECIMAL(10, 2) DEFAULT 0,
    isDeleted BOOLEAN DEFAULT FALSE,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Sales Table
CREATE TABLE IF NOT EXISTS sales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    billId VARCHAR(50) NOT NULL,
    customerName VARCHAR(255),
    productName VARCHAR(255),
    totalAmount DECIMAL(10, 2),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Settings Table
CREATE TABLE IF NOT EXISTS settings (
    id VARCHAR(50) PRIMARY KEY,
    businessName VARCHAR(255),
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(100),
    gstin VARCHAR(50),
    footerText TEXT
);

-- Insert a default admin user (password: admin123)
-- In a real app, this should be hashed.
INSERT IGNORE INTO users (username, password, role) VALUES ('admin', 'admin123', 'admin');
