-- Notification Service Database Schema
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    order_id INTEGER,
    type VARCHAR(50) NOT NULL CHECK (type IN ('order_confirmation', 'payment_confirmation', 'payment_failed', 'order_status_update', 'delivery_update')),
    channel VARCHAR(20) NOT NULL DEFAULT 'simulated_email' CHECK (channel IN ('simulated_email', 'smtp', 'in_app')),
    recipient_email VARCHAR(160),
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'sent' CHECK (status IN ('queued', 'sent', 'failed')),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_order_id ON notifications(order_id);
