-- PostgreSQL Schema Reference for Murali Electronics CRM
-- Tables are also auto-created on startup via SQLAlchemy Base.metadata.create_all()

CREATE TABLE IF NOT EXISTS stores (
    id VARCHAR(40) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    city VARCHAR(80) NOT NULL,
    address VARCHAR(255) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    whatsapp_number VARCHAR(40) NOT NULL,
    manager_name VARCHAR(100) NOT NULL,
    timings VARCHAR(100) DEFAULT '10:00 AM – 9:30 PM (Daily)',
    staff_roster JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    sku VARCHAR(50) UNIQUE NOT NULL,
    model_code VARCHAR(50) NOT NULL,
    name VARCHAR(200) NOT NULL,
    brand VARCHAR(60) NOT NULL,
    category VARCHAR(60) NOT NULL,
    subcategory VARCHAR(80) NOT NULL,
    specs JSONB DEFAULT '[]'::jsonb,
    store_price INTEGER NOT NULL,
    mrp INTEGER NOT NULL,
    discount_percent INTEGER DEFAULT 0,
    is_price_drop BOOLEAN DEFAULT FALSE,
    stock_by_store JSONB DEFAULT '{}'::jsonb,
    warranty_summary VARCHAR(180) DEFAULT '1 Year Brand Warranty',
    default_install_fee INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    whatsapp_number VARCHAR(30) NOT NULL,
    email VARCHAR(140),
    city VARCHAR(80) NOT NULL,
    address VARCHAR(255) DEFAULT '',
    preferred_store_id VARCHAR(40) NOT NULL REFERENCES stores(id),
    loyalty_tier VARCHAR(40) DEFAULT 'Standard',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leads (
    id SERIAL PRIMARY KEY,
    lead_code VARCHAR(30) UNIQUE NOT NULL,
    customer_id INTEGER NOT NULL REFERENCES customers(id),
    store_id VARCHAR(40) NOT NULL REFERENCES stores(id),
    product_id INTEGER REFERENCES products(id),
    stage VARCHAR(40) DEFAULT 'new_whatsapp',
    priority VARCHAR(20) DEFAULT 'warm',
    source VARCHAR(60) DEFAULT 'WhatsApp Storefront',
    quoted_price INTEGER DEFAULT 0,
    installation_fee INTEGER DEFAULT 0,
    discount_note VARCHAR(200) DEFAULT 'Indicative store offer',
    assigned_to VARCHAR(100) DEFAULT 'Store Desk',
    next_followup_at VARCHAR(40) DEFAULT '',
    notes TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lead_activities (
    id SERIAL PRIMARY KEY,
    lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    activity_type VARCHAR(40) DEFAULT 'note',
    message TEXT NOT NULL,
    created_by VARCHAR(100) DEFAULT 'CRM User',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    order_number VARCHAR(40) UNIQUE NOT NULL,
    lead_id INTEGER REFERENCES leads(id),
    customer_id INTEGER NOT NULL REFERENCES customers(id),
    store_id VARCHAR(40) NOT NULL REFERENCES stores(id),
    product_id INTEGER NOT NULL REFERENCES products(id),
    final_price INTEGER NOT NULL,
    installation_fee INTEGER DEFAULT 0,
    payment_mode VARCHAR(60) DEFAULT 'In-Store UPI',
    payment_status VARCHAR(60) DEFAULT 'Paid at Store',
    delivery_status VARCHAR(50) DEFAULT 'Pending Dispatch',
    installation_status VARCHAR(50) DEFAULT 'Scheduled',
    installation_date VARCHAR(30) DEFAULT '',
    technician_name VARCHAR(100) DEFAULT 'Unassigned',
    serial_number VARCHAR(80) DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS service_tickets (
    id SERIAL PRIMARY KEY,
    ticket_number VARCHAR(40) UNIQUE NOT NULL,
    customer_id INTEGER NOT NULL REFERENCES customers(id),
    order_id INTEGER REFERENCES orders(id),
    store_id VARCHAR(40) NOT NULL REFERENCES stores(id),
    product_id INTEGER NOT NULL REFERENCES products(id),
    issue_category VARCHAR(80) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(30) DEFAULT 'normal',
    status VARCHAR(30) DEFAULT 'open',
    assigned_technician VARCHAR(100) DEFAULT 'Store Service Desk',
    resolution_notes TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
