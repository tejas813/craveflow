-- Seed Delivery Partner (linked to user_id 3: Rahul Verma)
INSERT INTO delivery_partners (id, user_id, full_name, phone, vehicle_type, vehicle_number, is_available, active_deliveries_count)
VALUES
(1, 3, 'Rahul Verma', '+91-9876543220', 'Electric Scooter', 'KA-01-EV-4521', TRUE, 1)
ON CONFLICT (id) DO NOTHING;

SELECT setval('delivery_partners_id_seq', COALESCE((SELECT MAX(id) FROM delivery_partners), 1));

INSERT INTO deliveries (id, order_id, restaurant_id, restaurant_name, customer_id, customer_name, customer_phone, delivery_address, partner_id, status, estimated_minutes)
VALUES
(1, 1, 1, 'Spice Garden Bistro', 1, 'Aarav Sharma', '+91-9876543210', '101 Palm Grove Apartments, Koramangala, Bengaluru 560034', 1, 'in_transit', 18)
ON CONFLICT (id) DO NOTHING;

SELECT setval('deliveries_id_seq', COALESCE((SELECT MAX(id) FROM deliveries), 1));
