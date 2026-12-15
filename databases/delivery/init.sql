-- Delivery Service Database Schema
CREATE TABLE IF NOT EXISTS delivery_partners (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    vehicle_type VARCHAR(40) NOT NULL DEFAULT 'Bike',
    vehicle_number VARCHAR(30) NOT NULL DEFAULT 'MH-12-AB-1234',
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    active_deliveries_count INTEGER NOT NULL DEFAULT 0 CHECK (active_deliveries_count >= 0),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS deliveries (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL UNIQUE,
    restaurant_id INTEGER NOT NULL,
    restaurant_name VARCHAR(150) NOT NULL,
    customer_id INTEGER NOT NULL,
    customer_name VARCHAR(120) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL DEFAULT '',
    delivery_address TEXT NOT NULL,
    partner_id INTEGER REFERENCES delivery_partners(id) ON DELETE SET NULL,
    status VARCHAR(40) NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'accepted', 'picked_up', 'in_transit', 'delivered', 'cancelled')),
    estimated_minutes INTEGER NOT NULL DEFAULT 30,
    picked_up_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_deliveries_order_id ON deliveries(order_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_partner_id ON deliveries(partner_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON deliveries(status);
