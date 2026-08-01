CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  role_id INTEGER REFERENCES roles(id),
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  parent_id INTEGER REFERENCES categories(id)
);

CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  category_id INTEGER REFERENCES categories(id),
  name VARCHAR(150) NOT NULL,
  brand VARCHAR(80),
  fabric VARCHAR(80),
  tax_percent NUMERIC(5,2) NOT NULL DEFAULT 0
);

CREATE TABLE product_variants (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id),
  sku VARCHAR(60) UNIQUE NOT NULL,
  barcode VARCHAR(60) UNIQUE NOT NULL,
  size VARCHAR(20) NOT NULL,
  color VARCHAR(40) NOT NULL,
  cost_price NUMERIC(12,2) NOT NULL,
  selling_price NUMERIC(12,2) NOT NULL,
  mrp NUMERIC(12,2) NOT NULL
);

CREATE TABLE stock_movements (
  id SERIAL PRIMARY KEY,
  variant_id INTEGER NOT NULL REFERENCES product_variants(id),
  movement_type VARCHAR(20) NOT NULL,
  quantity INTEGER NOT NULL,
  reference_type VARCHAR(40),
  reference_id VARCHAR(80),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) UNIQUE,
  email VARCHAR(150),
  loyalty_tier VARCHAR(40) DEFAULT 'Regular',
  default_discount_percent NUMERIC(5,2) NOT NULL DEFAULT 0
);

CREATE TABLE invoices (
  id SERIAL PRIMARY KEY,
  invoice_number VARCHAR(40) UNIQUE NOT NULL,
  customer_id INTEGER REFERENCES customers(id),
  cashier_id INTEGER REFERENCES users(id),
  status VARCHAR(20) NOT NULL DEFAULT 'draft',
  subtotal NUMERIC(12,2) NOT NULL,
  tax_total NUMERIC(12,2) NOT NULL,
  grand_total NUMERIC(12,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE invoice_items (
  id SERIAL PRIMARY KEY,
  invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  variant_id INTEGER NOT NULL REFERENCES product_variants(id),
  quantity INTEGER NOT NULL,
  unit_price NUMERIC(12,2) NOT NULL,
  tax_percent NUMERIC(5,2) NOT NULL,
  discount_percent NUMERIC(5,2) NOT NULL DEFAULT 0
);

CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  mode VARCHAR(20) NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  metadata JSONB,
  paid_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE cash_sessions (
  id SERIAL PRIMARY KEY,
  opened_by INTEGER REFERENCES users(id),
  opening_balance NUMERIC(12,2) NOT NULL,
  closed_by INTEGER REFERENCES users(id),
  closing_balance NUMERIC(12,2),
  opened_at TIMESTAMP NOT NULL DEFAULT NOW(),
  closed_at TIMESTAMP
);

CREATE TABLE cash_entries (
  id SERIAL PRIMARY KEY,
  session_id INTEGER NOT NULL REFERENCES cash_sessions(id) ON DELETE CASCADE,
  entry_type VARCHAR(20) NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  note TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
