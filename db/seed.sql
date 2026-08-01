INSERT INTO roles (name) VALUES ('Admin'), ('Manager'), ('Cashier'), ('Staff');

INSERT INTO stores (name, code, address) VALUES
('Main Garments Store', 'MAIN', 'City Center');

INSERT INTO categories (name) VALUES
('Men''s'), ('Women''s'), ('Kids');

INSERT INTO categories (name, parent_id) VALUES
('T-Shirts', 1), ('Shirts', 1), ('Trousers', 1), ('Pants', 2);

INSERT INTO brands (name) VALUES ('UrbanWear'), ('ClassicFit'), ('DailyCotton');

INSERT INTO products (category_id, brand_id, name, fabric, description) VALUES
(4, 1, 'Men Round Neck T-Shirt', 'Cotton', 'Regular fit cotton tee'),
(5, 2, 'Formal Slim Shirt', 'Linen Blend', 'Office wear slim shirt'),
(6, 3, 'Stretch Trousers', 'Poly-Cotton', 'Comfort stretch trousers');

INSERT INTO product_variants (product_id, sku, barcode, size, color, mrp, cost_price, selling_price, tax_percent, low_stock_threshold) VALUES
(1, 'MRTS-BLK-M', '8901234567001', 'M', 'Black', 799, 420, 699, 5, 8),
(1, 'MRTS-BLK-L', '8901234567002', 'L', 'Black', 799, 420, 699, 5, 8),
(2, 'FSH-BLU-40', '8901234567003', '40', 'Blue', 1499, 840, 1299, 12, 5),
(3, 'STR-OLV-32', '8901234567004', '32', 'Olive', 1799, 990, 1599, 12, 4);

INSERT INTO inventory_stock (store_id, variant_id, quantity) VALUES
(1, 1, 30), (1, 2, 25), (1, 3, 12), (1, 4, 10);

INSERT INTO customers (full_name, phone, email, loyalty_tier, default_discount_percent) VALUES
('Asha Nair', '9000000001', 'asha@example.com', 'Silver', 3),
('Rahul Menon', '9000000002', 'rahul@example.com', 'Gold', 5);

INSERT INTO suppliers (name, phone, email, gstin) VALUES
('Metro Textile Supplies', '9888800001', 'metro@suppliers.com', '29ABCDE1234F1Z5');
