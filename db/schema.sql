-- PostgreSQL schema for garment POS

CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  role_id INT NOT NULL REFERENCES roles(id),
  full_name VARCHAR(120) NOT NULL,
  username VARCHAR(80) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE stores (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  code VARCHAR(20) UNIQUE NOT NULL,
  address TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  parent_id INT REFERENCES categories(id)
);

CREATE TABLE brands (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) UNIQUE NOT NULL
);

CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  category_id INT NOT NULL REFERENCES categories(id),
  brand_id INT REFERENCES brands(id),
  name VARCHAR(180) NOT NULL,
  description TEXT,
  fabric VARCHAR(100),
  hsn_sac VARCHAR(20),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE product_variants (
  id SERIAL PRIMARY KEY,
  product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku VARCHAR(80) UNIQUE NOT NULL,
  barcode VARCHAR(40) UNIQUE NOT NULL,
  size VARCHAR(20) NOT NULL,
  color VARCHAR(40) NOT NULL,
  mrp NUMERIC(12,2) NOT NULL,
  cost_price NUMERIC(12,2) NOT NULL,
  selling_price NUMERIC(12,2) NOT NULL,
  tax_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  low_stock_threshold INT NOT NULL DEFAULT 5,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (product_id, size, color)
);

CREATE TABLE inventory_stock (
  id SERIAL PRIMARY KEY,
  store_id INT NOT NULL REFERENCES stores(id),
  variant_id INT NOT NULL REFERENCES product_variants(id),
  quantity INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, variant_id)
);

CREATE TABLE inventory_movements (
  id SERIAL PRIMARY KEY,
  store_id INT NOT NULL REFERENCES stores(id),
  variant_id INT NOT NULL REFERENCES product_variants(id),
  movement_type VARCHAR(20) NOT NULL,
  quantity INT NOT NULL,
  reason VARCHAR(120),
  reference_type VARCHAR(40),
  reference_id INT,
  created_by INT REFERENCES users(id),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) UNIQUE,
  email VARCHAR(120),
  address TEXT,
  loyalty_tier VARCHAR(30) NOT NULL DEFAULT 'Regular',
  default_discount_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  credit_limit NUMERIC(12,2) NOT NULL DEFAULT 0,
  outstanding_balance NUMERIC(12,2) NOT NULL DEFAULT 0,
  birthday DATE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE customer_discount_history (
  id SERIAL PRIMARY KEY,
  customer_id INT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  discount_type VARCHAR(20) NOT NULL,
  discount_percent NUMERIC(5,2) NOT NULL,
  source VARCHAR(120),
  valid_from TIMESTAMP,
  valid_to TIMESTAMP,
  used_in_invoice_id INT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE invoices (
  id SERIAL PRIMARY KEY,
  invoice_number VARCHAR(40) UNIQUE NOT NULL,
  store_id INT NOT NULL REFERENCES stores(id),
  customer_id INT REFERENCES customers(id),
  cashier_id INT REFERENCES users(id),
  status VARCHAR(20) NOT NULL DEFAULT 'COMPLETED',
  subtotal NUMERIC(12,2) NOT NULL,
  item_discount_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  customer_discount_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  bill_discount_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  tax_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  round_off NUMERIC(12,2) NOT NULL DEFAULT 0,
  grand_total NUMERIC(12,2) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE invoice_items (
  id SERIAL PRIMARY KEY,
  invoice_id INT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  variant_id INT NOT NULL REFERENCES product_variants(id),
  quantity INT NOT NULL,
  unit_price NUMERIC(12,2) NOT NULL,
  item_discount_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  tax_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  line_total NUMERIC(12,2) NOT NULL
);

CREATE TABLE invoice_payments (
  id SERIAL PRIMARY KEY,
  invoice_id INT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  payment_mode VARCHAR(20) NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  reference_no VARCHAR(80),
  paid_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE held_bills (
  id SERIAL PRIMARY KEY,
  store_id INT NOT NULL REFERENCES stores(id),
  held_by INT REFERENCES users(id),
  payload JSONB NOT NULL,
  held_at TIMESTAMP NOT NULL DEFAULT NOW(),
  resumed_at TIMESTAMP
);

CREATE TABLE returns (
  id SERIAL PRIMARY KEY,
  original_invoice_id INT NOT NULL REFERENCES invoices(id),
  return_invoice_id INT REFERENCES invoices(id),
  refund_amount NUMERIC(12,2) NOT NULL,
  refund_mode VARCHAR(20) NOT NULL,
  reason TEXT,
  created_by INT REFERENCES users(id),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE suppliers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(120),
  address TEXT,
  gstin VARCHAR(20),
  outstanding_due NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE purchase_orders (
  id SERIAL PRIMARY KEY,
  po_number VARCHAR(40) UNIQUE NOT NULL,
  supplier_id INT NOT NULL REFERENCES suppliers(id),
  store_id INT NOT NULL REFERENCES stores(id),
  status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE goods_receipts (
  id SERIAL PRIMARY KEY,
  grn_number VARCHAR(40) UNIQUE NOT NULL,
  purchase_order_id INT REFERENCES purchase_orders(id),
  supplier_id INT NOT NULL REFERENCES suppliers(id),
  store_id INT NOT NULL REFERENCES stores(id),
  invoice_number VARCHAR(80),
  received_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE grn_items (
  id SERIAL PRIMARY KEY,
  grn_id INT NOT NULL REFERENCES goods_receipts(id) ON DELETE CASCADE,
  variant_id INT NOT NULL REFERENCES product_variants(id),
  quantity INT NOT NULL,
  cost_price NUMERIC(12,2) NOT NULL
);

CREATE TABLE expenses (
  id SERIAL PRIMARY KEY,
  store_id INT NOT NULL REFERENCES stores(id),
  title VARCHAR(120) NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  expense_date DATE NOT NULL,
  notes TEXT
);

CREATE TABLE cash_sessions (
  id SERIAL PRIMARY KEY,
  store_id INT NOT NULL REFERENCES stores(id),
  opened_by INT REFERENCES users(id),
  closed_by INT REFERENCES users(id),
  opening_balance NUMERIC(12,2) NOT NULL,
  expected_closing NUMERIC(12,2),
  actual_closing NUMERIC(12,2),
  discrepancy NUMERIC(12,2),
  opened_at TIMESTAMP NOT NULL DEFAULT NOW(),
  closed_at TIMESTAMP
);

CREATE TABLE cash_transactions (
  id SERIAL PRIMARY KEY,
  cash_session_id INT NOT NULL REFERENCES cash_sessions(id) ON DELETE CASCADE,
  transaction_type VARCHAR(20) NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE coupons (
  id SERIAL PRIMARY KEY,
  code VARCHAR(40) UNIQUE NOT NULL,
  discount_type VARCHAR(20) NOT NULL,
  discount_value NUMERIC(12,2) NOT NULL,
  min_bill_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  stackable BOOLEAN NOT NULL DEFAULT FALSE,
  valid_from TIMESTAMP,
  valid_to TIMESTAMP,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE audit_logs (
  id SERIAL PRIMARY KEY,
  actor_user_id INT REFERENCES users(id),
  module_name VARCHAR(40) NOT NULL,
  action VARCHAR(40) NOT NULL,
  payload JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
